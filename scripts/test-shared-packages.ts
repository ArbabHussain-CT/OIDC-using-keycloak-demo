/**
 * Automated Verification Suite for Shared Integration Packages:
 * - @corporate-sso/auth-server
 * - @corporate-sso/auth-client
 */

import { createTokenVerifier, createAuthMiddleware, requireRole, requireRealmRole, requireClientRole } from '../packages/auth-server/src/index.js';
import { createKeycloakClient, KeycloakAuthProvider, useAuth, AuthContext } from '../packages/auth-client/src/index.js';
import type { Request, Response, NextFunction } from 'express';

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';

async function getAccessToken(clientId: string, username: string, password: string = 'password123'): Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', clientId);
  params.append('username', username);
  params.append('password', password);

  const res = await fetch(KEYCLOAK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to obtain access token: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function runSharedPackagesVerification() {
  console.log('================================================================');
  console.log('  Shared Integration Packages Automated Verification Suite');
  console.log('  Testing: @corporate-sso/auth-server & @corporate-sso/auth-client');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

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

  // -------------------------------------------------------------
  // Part 1: @corporate-sso/auth-server Verification
  // -------------------------------------------------------------
  console.log('[Part 1: @corporate-sso/auth-server]');

  const verifier = createTokenVerifier({
    keycloakUrl: 'http://localhost:6080',
    realm: 'corporate',
  });

  assert(verifier.issuer === 'http://localhost:6080/realms/corporate', 'TokenVerifier constructs correct issuer URI');
  assert(verifier.jwksUri === 'http://localhost:6080/realms/corporate/protocol/openid-connect/certs', 'TokenVerifier constructs correct JWKS URI');

  console.log('\n  Fetching live Keycloak token for Alice (corporate-lms)...');
  const aliceToken = await getAccessToken('corporate-lms', 'alice');

  // Test decodeClaims
  const decoded = verifier.decodeClaims(aliceToken);
  assert(decoded !== null && decoded.preferred_username === 'alice', 'decodeClaims correctly extracts claims without network verification');
  assert(Boolean(decoded?.sub), 'decodeClaims preserves subject UUID');

  // Test verifyToken against Keycloak JWKS
  console.log('  Verifying token cryptographic signature with JWKS...');
  const verifiedUser = await verifier.verifyToken(aliceToken);
  assert(verifiedUser.username === 'alice', 'verifyToken returns AuthenticatedUser with correct username');
  assert(verifiedUser.realmRoles.includes('employee'), 'verifyToken includes employee realm role');
  assert(verifiedUser.realmRoles.includes('manager'), 'verifyToken includes manager realm role');

  // Test role helper functions
  assert(verifier.hasRealmRole(verifiedUser, 'employee') === true, 'hasRealmRole returns true for assigned employee role');
  assert(verifier.hasRealmRole(verifiedUser, 'non-existent-role') === false, 'hasRealmRole returns false for unassigned role');
  assert(verifier.hasClientRole(verifiedUser, 'corporate-lms', 'lms-user') === true, 'hasClientRole returns true for lms-user');

  // Test Express Middleware
  console.log('\n  Testing Express middleware factories...');
  const authMiddleware = createAuthMiddleware(verifier);

  // 1. Missing header -> 401
  let middlewareStatus = 0;
  let middlewareBody: any = null;
  let nextCalled = false;

  const mockRes = {
    status(code: number) {
      middlewareStatus = code;
      return this;
    },
    json(data: any) {
      middlewareBody = data;
      return this;
    },
  } as unknown as Response;

  await authMiddleware({ headers: {} } as Request, mockRes, () => { nextCalled = true; });
  assert(middlewareStatus === 401 && middlewareBody?.error === 'Unauthorized', 'createAuthMiddleware rejects missing Authorization header with 401');

  // 2. Valid token -> next() and req.user populated
  nextCalled = false;
  const mockValidReq = { headers: { authorization: `Bearer ${aliceToken}` } } as Request;
  await authMiddleware(mockValidReq, mockRes, () => { nextCalled = true; });
  assert(nextCalled === true, 'createAuthMiddleware calls next() for valid token');
  assert(mockValidReq.user?.username === 'alice', 'createAuthMiddleware populates req.user');

  // 3. requireRealmRole
  const managerGuard = requireRealmRole('manager');
  nextCalled = false;
  managerGuard(mockValidReq, mockRes, () => { nextCalled = true; });
  assert(nextCalled === true, 'requireRealmRole passes when user has realm role');

  const adminGuard = requireRealmRole('admin');
  middlewareStatus = 0;
  nextCalled = false;
  adminGuard(mockValidReq, mockRes, () => { nextCalled = true; });
  assert(middlewareStatus === 403 && nextCalled === false, 'requireRealmRole blocks missing realm role with 403');

  // -------------------------------------------------------------
  // Part 2: @corporate-sso/auth-client Verification
  // -------------------------------------------------------------
  console.log('\n[Part 2: @corporate-sso/auth-client]');

  const clientWrapper = createKeycloakClient({
    clientId: 'corporate-lms',
    url: 'http://localhost:6080',
    realm: 'corporate',
  });

  assert(typeof clientWrapper.keycloak === 'object', 'createKeycloakClient creates Keycloak instance');
  assert(typeof clientWrapper.initKeycloak === 'function', 'createKeycloakClient creates initKeycloak function');
  assert(typeof KeycloakAuthProvider === 'function', 'KeycloakAuthProvider React component exported');
  assert(typeof useAuth === 'function', 'useAuth hook exported');
  assert(typeof AuthContext === 'object', 'AuthContext context object exported');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Shared Package Tests Passed Successfully!`);
  console.log('================================================================\n');
}

runSharedPackagesVerification().catch((err) => {
  console.error('\n❌ Shared packages test suite failed:', err);
  process.exit(1);
});
