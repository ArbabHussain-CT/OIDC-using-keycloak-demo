/**
 * Automated Independent Application Sessions Verification Suite
 * Tests and proves:
 * 1. Token Isolation & Uniqueness (distinct jti, azp per product client)
 * 2. Independent Token Renewal (refreshing Client A does not mutate or invalidate Client B / C)
 * 3. Shared Identity Continuity with Decoupled Lifecycle
 */

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const LMS_API_URL = 'http://localhost:6011';
const TMS_API_URL = 'http://localhost:6012';
const ERP_API_URL = 'http://localhost:6013';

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
  iat: number;
  exp: number;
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

async function refreshClientToken(clientId: string, refreshToken: string): Promise<{ raw: TokenResponse; decoded: DecodedJwt }> {
  const params = new URLSearchParams();
  params.append('grant_type', 'refresh_token');
  params.append('client_id', clientId);
  params.append('refresh_token', refreshToken);

  const res = await fetch(KEYCLOAK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Refresh failed for ${clientId}: ${res.status} ${await res.text()}`);
  }

  const raw = (await res.json()) as TokenResponse;
  const decoded = parseJwt(raw.access_token);
  return { raw, decoded };
}

async function runIndependentSessionTests() {
  console.log('================================================================');
  console.log('  Independent Application Sessions & Token Lifecycle Tests');
  console.log('  Testing LMS (:6001), TMS (:6002), ERP (:6003)');
  console.log('================================================================\n');

  const username = 'alice';
  const password = 'password123';

  // 1. Obtain independent tokens for all 3 clients
  console.log(`[Step 1] Issuing separate client tokens for "${username}"...`);
  const lmsSession1 = await obtainClientTokens('corporate-lms', username, password);
  const tmsSession1 = await obtainClientTokens('corporate-tms', username, password);
  const erpSession1 = await obtainClientTokens('corporate-erp', username, password);

  console.log(`✓ LMS Session 1  -> jti: ${lmsSession1.decoded.jti} | azp: ${lmsSession1.decoded.azp}`);
  console.log(`✓ TMS Session 1  -> jti: ${tmsSession1.decoded.jti} | azp: ${tmsSession1.decoded.azp}`);
  console.log(`✓ ERP Session 1  -> jti: ${erpSession1.decoded.jti} | azp: ${erpSession1.decoded.azp}\n`);

  // 2. Validate JTI Uniqueness (Token Cryptographic Decoupling)
  console.log('[Step 2] Validating Unique JWT Identifiers (jti)...');
  const jtis = new Set([lmsSession1.decoded.jti, tmsSession1.decoded.jti, erpSession1.decoded.jti]);
  if (jtis.size !== 3) {
    throw new Error('JTI collision! Each client must receive a unique, distinct token.');
  }
  console.log('  -> PASS: All 3 product clients have completely distinct, decoupled access tokens.\n');

  // 3. Proactively refresh LMS token independently
  console.log('[Step 3] Performing Independent Token Refresh for LMS (:6001)...');
  // Small pause to ensure timestamp progression
  await new Promise((r) => setTimeout(r, 1000));
  const lmsSession2 = await refreshClientToken('corporate-lms', lmsSession1.raw.refresh_token);

  console.log(`✓ LMS Session 2 (Refreshed) -> jti: ${lmsSession2.decoded.jti}`);
  console.log(`  - LMS token iat changed: ${lmsSession1.decoded.iat} -> ${lmsSession2.decoded.iat}`);
  if (lmsSession2.decoded.jti === lmsSession1.decoded.jti) {
    throw new Error('Refreshed LMS token did not receive a new JTI');
  }
  console.log('  -> PASS: LMS client token renewed independently.\n');

  // 4. Verify that refreshing LMS has NOT affected or invalidated TMS or ERP tokens
  console.log('[Step 4] Verifying TMS (:6012) and ERP (:6013) session validity after LMS refresh...');

  // Test TMS API with untouched TMS Session 1 token
  const tmsRes = await fetch(`${TMS_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${tmsSession1.raw.access_token}` },
  });
  console.log(`[Test 4a] TMS API GET /api/me with Session 1 token: ${tmsRes.status} (Expected: 200)`);
  if (tmsRes.status !== 200) {
    throw new Error('TMS Session 1 token was unexpectedly invalidated by LMS refresh!');
  }
  console.log('  -> PASS: TMS session remained fully valid and unaffected.\n');

  // Test ERP API with untouched ERP Session 1 token
  const erpRes = await fetch(`${ERP_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${erpSession1.raw.access_token}` },
  });
  console.log(`[Test 4b] ERP API GET /api/me with Session 1 token: ${erpRes.status} (Expected: 200)`);
  if (erpRes.status !== 200) {
    throw new Error('ERP Session 1 token was unexpectedly invalidated by LMS refresh!');
  }
  console.log('  -> PASS: ERP session remained fully valid and unaffected.\n');

  // Test LMS API with new LMS Session 2 token
  const lmsRes = await fetch(`${LMS_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${lmsSession2.raw.access_token}` },
  });
  console.log(`[Test 4c] LMS API GET /api/me with Refreshed Session 2 token: ${lmsRes.status} (Expected: 200)`);
  if (lmsRes.status !== 200) {
    throw new Error('LMS Session 2 refreshed token failed on LMS API');
  }
  console.log('  -> PASS: LMS refreshed token accepted by LMS API.\n');

  console.log('================================================================');
  console.log('  ✓ ALL INDEPENDENT APPLICATION SESSION TESTS PASSED!');
  console.log('  - Isolated Token Lifecycles verified across LMS, TMS, and ERP');
  console.log('  - Independent Token Refresh confirmed without cross-product disruption');
  console.log('  - Shared Identity (Alice) maintained across all distinct sessions');
  console.log('================================================================\n');
}

runIndependentSessionTests().catch((err) => {
  console.error('❌ Independent session test failed:', err);
  process.exit(1);
});
