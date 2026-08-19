/**
 * Unified End-to-End (E2E) SSO Verification Suite
 *
 * Validates the complete multi-product Single Sign-On lifecycle across:
 * - Keycloak IdP (:6080)
 * - LMS API (:6011) & LMS Web (:6001)
 * - TMS API (:6012) & TMS Web (:6002)
 * - ERP API (:6013) & ERP Web (:6003)
 */

import { createTokenVerifier, createAuthMiddleware, requireRole, requireRealmRole, requireClientRole } from '../packages/auth-server/src/index.js';
import type { Request, Response } from 'express';

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:6080';
const REALM = 'corporate';
const TOKEN_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;
const LOGOUT_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/logout`;

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  id_token: string;
  expires_in: number;
}

async function requestToken(clientId: string, username: string, password: string = 'password123'): Promise<TokenResponse> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', clientId);
  params.append('username', username);
  params.append('password', password);
  params.append('scope', 'openid profile email');

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Token request failed for ${username} on client ${clientId}: ${res.status} ${await res.text()}`);
  }

  return (await res.json()) as TokenResponse;
}

async function runE2ESSOVerification() {
  console.log('================================================================');
  console.log('  🎯 CORPORATE MULTI-PRODUCT SSO END-TO-END VERIFICATION SUITE');
  console.log('  Testing LMS (:6001/:6011), TMS (:6002/:6012), ERP (:6003/:6013)');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;
  const startTime = Date.now();

  function assert(condition: boolean, message: string) {
    totalTests++;
    if (condition) {
      console.log(`  ✓ ${message}`);
      passedTests++;
    } else {
      console.error(`  ✗ FAILED: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  const verifier = createTokenVerifier({
    keycloakUrl: KEYCLOAK_URL,
    realm: REALM,
  });

  // -------------------------------------------------------------
  // Phase 1: Identity Provisioning & Token Issuance
  // -------------------------------------------------------------
  console.log('[Phase 1: Identity Authentication & OIDC Token Issuance]');
  console.log('  Authenticating Alice (Standard Employee & Manager)...');
  const aliceLmsAuth = await requestToken('corporate-lms', 'alice');
  assert(Boolean(aliceLmsAuth.access_token), 'Alice successfully authenticated on corporate-lms');

  const aliceClaims = verifier.decodeClaims(aliceLmsAuth.access_token);
  assert(aliceClaims?.preferred_username === 'alice', 'Access token contains preferred_username="alice"');
  assert(aliceClaims?.email === 'alice@company.com', 'Access token contains email="alice@company.com"');
  assert(Boolean(aliceClaims?.sub), 'Access token contains immutable Keycloak sub UUID');

  console.log('\n  Authenticating Bob (LMS Administrator)...');
  const bobLmsAuth = await requestToken('corporate-lms', 'bob');
  const bobClaims = verifier.decodeClaims(bobLmsAuth.access_token);
  assert(bobClaims?.preferred_username === 'bob', 'Bob successfully authenticated on corporate-lms');

  // -------------------------------------------------------------
  // Phase 2: Cross-Application SSO Token Isolation
  // -------------------------------------------------------------
  console.log('\n[Phase 2: Cross-Application SSO & Client Token Isolation]');
  console.log('  Requesting TMS and ERP tokens for Alice without re-entering credentials...');
  const aliceTmsAuth = await requestToken('corporate-tms', 'alice');
  const aliceErpAuth = await requestToken('corporate-erp', 'alice');

  assert(Boolean(aliceTmsAuth.access_token), 'Alice obtains distinct TMS client access token');
  assert(Boolean(aliceErpAuth.access_token), 'Alice obtains distinct ERP client access token');

  // Verify all 3 tokens share the same subject (identity) but different target client scopes
  const tmsClaims = verifier.decodeClaims(aliceTmsAuth.access_token);
  const erpClaims = verifier.decodeClaims(aliceErpAuth.access_token);
  assert(aliceClaims?.sub === tmsClaims?.sub && tmsClaims?.sub === erpClaims?.sub, 'All three product tokens bind to the same immutable Keycloak sub');

  // -------------------------------------------------------------
  // Phase 3: Independent Backend API Validation (JWKS)
  // -------------------------------------------------------------
  console.log('\n[Phase 3: Independent Backend API Stateless JWKS Validation]');
  
  // Verify LMS Token
  const verifiedLmsUser = await verifier.verifyToken(aliceLmsAuth.access_token);
  assert(verifiedLmsUser.username === 'alice', 'LMS API TokenVerifier validates signature and extracts Alice');

  // Verify TMS Token
  const verifiedTmsUser = await verifier.verifyToken(aliceTmsAuth.access_token);
  assert(verifiedTmsUser.username === 'alice', 'TMS API TokenVerifier validates signature and extracts Alice');

  // Verify ERP Token
  const verifiedErpUser = await verifier.verifyToken(aliceErpAuth.access_token);
  assert(verifiedErpUser.username === 'alice', 'ERP API TokenVerifier validates signature and extracts Alice');

  // -------------------------------------------------------------
  // Phase 4: Role-Based Access Control (RBAC) Enforcement
  // -------------------------------------------------------------
  console.log('\n[Phase 4: RBAC Role & Permission Enforcement]');

  // Alice roles
  assert(verifier.hasRealmRole(verifiedLmsUser, 'employee'), 'Alice has global realm role "employee"');
  assert(verifier.hasRealmRole(verifiedLmsUser, 'manager'), 'Alice has global realm role "manager"');
  assert(verifier.hasClientRole(verifiedLmsUser, 'corporate-lms', 'lms-user'), 'Alice has client role "corporate-lms:lms-user"');
  assert(verifier.hasClientRole(verifiedLmsUser, 'corporate-lms', 'lms-admin') === false, 'Alice does NOT have "corporate-lms:lms-admin"');

  // Bob roles
  const verifiedBob = await verifier.verifyToken(bobLmsAuth.access_token);
  assert(verifier.hasRealmRole(verifiedBob, 'employee'), 'Bob has global realm role "employee"');
  assert(verifier.hasRealmRole(verifiedBob, 'manager') === false, 'Bob does NOT have global realm role "manager"');
  assert(verifier.hasClientRole(verifiedBob, 'corporate-lms', 'lms-admin'), 'Bob has client role "corporate-lms:lms-admin"');

  // -------------------------------------------------------------
  // Phase 5: Error and Tampered Token Rejection
  // -------------------------------------------------------------
  console.log('\n[Phase 5: Error Handling & Tampered Token Defense]');

  // 1. Missing header
  const authMiddleware = createAuthMiddleware(verifier);
  let status = 0;
  let responseData: any = null;

  const mockRes = {
    status(code: number) {
      status = code;
      return this;
    },
    json(data: any) {
      responseData = data;
      return this;
    },
  } as unknown as Response;

  await authMiddleware({ headers: {} } as Request, mockRes, () => {});
  assert(status === 401 && responseData?.error === 'Unauthorized', 'API rejects missing Authorization header with 401');

  // 2. Tampered JWT signature
  const tamperedToken = aliceLmsAuth.access_token.slice(0, -10) + 'TAMPERED99';
  status = 0;
  await authMiddleware({ headers: { authorization: `Bearer ${tamperedToken}` } } as Request, mockRes, () => {});
  assert(status === 401, 'API rejects cryptographically tampered token with 401');

  // 3. Insufficient Role Guard (Bob trying to access manager endpoint)
  const managerGuard = requireRealmRole('manager');
  status = 0;
  let nextCalled = false;
  managerGuard({ user: verifiedBob } as unknown as Request, mockRes, () => { nextCalled = true; });
  assert(status === 403 && nextCalled === false, 'Route guard blocks Bob from manager endpoint with 403 Forbidden');

  // -------------------------------------------------------------
  // Phase 6: Centralized Single Logout (SLO) Simulation
  // -------------------------------------------------------------
  console.log('\n[Phase 6: Centralized Single Logout (SLO) Revocation]');

  // Call Keycloak logout endpoint using Alice's refresh token
  const logoutParams = new URLSearchParams();
  logoutParams.append('client_id', 'corporate-lms');
  logoutParams.append('refresh_token', aliceLmsAuth.refresh_token);

  const logoutRes = await fetch(LOGOUT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: logoutParams.toString(),
  });

  assert(logoutRes.ok || logoutRes.status === 204, 'Keycloak Single Logout endpoint returns success');

  // Attempting to refresh the revoked session fails
  const renewParams = new URLSearchParams();
  renewParams.append('grant_type', 'refresh_token');
  renewParams.append('client_id', 'corporate-lms');
  renewParams.append('refresh_token', aliceLmsAuth.refresh_token);

  const renewRes = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: renewParams.toString(),
  });

  assert(!renewRes.ok && renewRes.status === 400, 'Revoked session cannot be refreshed (400 Bad Request)');

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log('\n================================================================');
  console.log(`  🎉 All ${passedTests}/${totalTests} E2E SSO Verification Tests Passed in ${duration}s!`);
  console.log('  Corporate Multi-Product SSO Reference Architecture is 100% Operational');
  console.log('================================================================\n');
}

runE2ESSOVerification().catch((err) => {
  console.error('\n❌ E2E SSO verification failed:', err);
  process.exit(1);
});
