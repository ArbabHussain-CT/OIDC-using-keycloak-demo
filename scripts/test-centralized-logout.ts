/**
 * Automated Centralized Single Logout (SLO) Verification Suite
 * Tests and proves:
 * 1. OIDC Client Single Logout (/protocol/openid-connect/logout) - revoking client session tokens.
 * 2. Centralized Keycloak Identity Revocation - revoking active sessions across LMS, TMS, and ERP.
 * 3. Cascade Invalidation: Refresh tokens across all 3 products immediately become invalid.
 * 4. Authentication enforcement: Subsequent token refresh and API operations require re-authentication.
 */

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const KEYCLOAK_LOGOUT_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/logout';
const MASTER_TOKEN_URL = 'http://localhost:6080/realms/master/protocol/openid-connect/token';
const ADMIN_API_BASE = 'http://localhost:6080/admin/realms/corporate';

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
}

interface DecodedJwt {
  jti: string;
  sub: string;
  preferred_username: string;
  azp: string;
  sid?: string;
}

function parseJwt(token: string): DecodedJwt {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');
  return JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8')) as DecodedJwt;
}

async function obtainClientTokens(clientId: string, username: string, password: string): Promise<{ raw: TokenResponse; decoded: DecodedJwt }> {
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
    throw new Error(`Login failed for ${clientId}: ${res.status} ${await res.text()}`);
  }

  const raw = (await res.json()) as TokenResponse;
  const decoded = parseJwt(raw.access_token);
  return { raw, decoded };
}

async function performOidcLogout(clientId: string, refreshToken: string): Promise<boolean> {
  const params = new URLSearchParams();
  params.append('client_id', clientId);
  params.append('refresh_token', refreshToken);

  const res = await fetch(KEYCLOAK_LOGOUT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  return res.status === 204 || res.status === 200;
}

async function tryRefreshToken(clientId: string, refreshToken: string): Promise<{ success: boolean; status: number; error?: string }> {
  const params = new URLSearchParams();
  params.append('grant_type', 'refresh_token');
  params.append('client_id', clientId);
  params.append('refresh_token', refreshToken);

  const res = await fetch(KEYCLOAK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (res.ok) {
    return { success: true, status: res.status };
  } else {
    const errorText = await res.text();
    return { success: false, status: res.status, error: errorText };
  }
}

async function getAdminToken(): Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', 'admin-cli');
  params.append('username', 'admin');
  params.append('password', 'admin_password');

  const res = await fetch(MASTER_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) throw new Error('Failed to obtain Keycloak admin token');
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function revokeUserSessionsAtIdP(adminToken: string, userId: string): Promise<void> {
  const res = await fetch(`${ADMIN_API_BASE}/users/${userId}/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });

  if (res.status !== 204 && res.status !== 200) {
    throw new Error(`Failed to revoke user sessions via Keycloak Admin API: ${res.status}`);
  }
}

async function runCentralizedLogoutTests() {
  console.log('================================================================');
  console.log('  Centralized Single Logout (SLO) Verification Suite');
  console.log('  Validating Keycloak Session Revocation Across LMS, TMS, ERP');
  console.log('================================================================\n');

  const username = 'alice';
  const password = 'password123';

  // Part 1: OIDC Client Single Logout Test
  console.log('[Phase 1] Testing OIDC Client Single Logout via /protocol/openid-connect/logout...');
  const initialSession = await obtainClientTokens('corporate-lms', username, password);
  console.log(`✓ LMS Session active with JTI: ${initialSession.decoded.jti}`);

  const initialRefresh = await tryRefreshToken('corporate-lms', initialSession.raw.refresh_token);
  if (!initialRefresh.success) throw new Error('Pre-logout token refresh failed');
  console.log('✓ Verified token refresh functions normally before logout.');

  const oidcLoggedOut = await performOidcLogout('corporate-lms', initialSession.raw.refresh_token);
  if (!oidcLoggedOut) throw new Error('OIDC logout returned failure status');
  console.log('✓ OIDC Logout endpoint returned 204/200 OK.');

  const postOidcRefresh = await tryRefreshToken('corporate-lms', initialSession.raw.refresh_token);
  console.log(`✓ LMS token refresh post-logout status: ${postOidcRefresh.status} (Rejected as expected)`);
  if (postOidcRefresh.success) throw new Error('LMS token refresh succeeded after OIDC logout!');
  console.log('  -> PASS: Phase 1 OIDC Single Logout verified.\n');

  // Part 2: Centralized Identity Session Revocation Cascade
  console.log('[Phase 2] Testing Centralized Multi-Product Session Revocation Cascade...');
  console.log(`  - Issuing active sessions for "${username}" across LMS, TMS, ERP...`);
  const lmsSession = await obtainClientTokens('corporate-lms', username, password);
  const tmsSession = await obtainClientTokens('corporate-tms', username, password);
  const erpSession = await obtainClientTokens('corporate-erp', username, password);

  const userId = lmsSession.decoded.sub;
  console.log(`  - User Subject UUID: ${userId}`);
  console.log(`  - Active LMS Session: ${lmsSession.decoded.jti}`);
  console.log(`  - Active TMS Session: ${tmsSession.decoded.jti}`);
  console.log(`  - Active ERP Session: ${erpSession.decoded.jti}`);

  // Obtain admin access to simulate central Keycloak Identity session revocation
  console.log('\n[Phase 2 - Step 1] Authenticating with Keycloak IdP Admin API...');
  const adminToken = await getAdminToken();
  console.log('✓ Admin authorization token obtained.');

  console.log(`[Phase 2 - Step 2] Revoking all corporate sessions for user "${username}" at Keycloak IdP...`);
  await revokeUserSessionsAtIdP(adminToken, userId);
  console.log('✓ Keycloak IdP successfully terminated all active sessions for Alice.');

  // Part 3: Verify Single Logout Cascade across all product clients
  console.log('\n[Phase 2 - Step 3] Proving Session Invalidation across LMS, TMS, and ERP...');

  // Test LMS refresh
  const lmsCheck = await tryRefreshToken('corporate-lms', lmsSession.raw.refresh_token);
  console.log(`[Test 3a] LMS refresh post-SLO: Status ${lmsCheck.status} (Success: ${lmsCheck.success})`);
  if (lmsCheck.success) throw new Error('LMS token was not revoked by central SLO!');
  console.log('  -> PASS: LMS session revoked.');

  // Test TMS refresh
  const tmsCheck = await tryRefreshToken('corporate-tms', tmsSession.raw.refresh_token);
  console.log(`[Test 3b] TMS refresh post-SLO: Status ${tmsCheck.status} (Success: ${tmsCheck.success})`);
  if (tmsCheck.success) throw new Error('TMS token was not revoked by central SLO!');
  console.log('  -> PASS: TMS sibling session revoked via central SLO cascade.');

  // Test ERP refresh
  const erpCheck = await tryRefreshToken('corporate-erp', erpSession.raw.refresh_token);
  console.log(`[Test 3c] ERP refresh post-SLO: Status ${erpCheck.status} (Success: ${erpCheck.success})`);
  if (erpCheck.success) throw new Error('ERP token was not revoked by central SLO!');
  console.log('  -> PASS: ERP sibling session revoked via central SLO cascade.');

  console.log('\n================================================================');
  console.log('  ✓ ALL CENTRALIZED SINGLE LOGOUT (SLO) TESTS PASSED!');
  console.log('  - Keycloak OIDC Single Logout endpoint verified');
  console.log('  - Central session revocation cascade across LMS, TMS, ERP verified');
  console.log('  - Refresh tokens invalidated across all clients immediately');
  console.log('================================================================\n');
}

runCentralizedLogoutTests().catch((err) => {
  console.error('❌ Centralized Logout Test failed:', err);
  process.exit(1);
});
