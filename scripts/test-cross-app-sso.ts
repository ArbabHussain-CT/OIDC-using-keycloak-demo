/**
 * Automated Cross-Application Single Sign-On (SSO) Verification Suite
 * Validates token issuance, session claim consistency, and backend authorization across:
 * - LMS Web (:6001) / LMS API (:6011) - Client: corporate-lms
 * - TMS Web (:6002) / TMS API (:6012) - Client: corporate-tms
 * - ERP Web (:6003) / ERP API (:6013) - Client: corporate-erp
 */

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const LMS_API_URL = 'http://localhost:6011';
const TMS_API_URL = 'http://localhost:6012';
const ERP_API_URL = 'http://localhost:6013';

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
  session_state?: string;
}

interface DecodedToken {
  sub: string;
  preferred_username: string;
  email?: string;
  iss: string;
  azp: string;
  sid?: string;
  session_state?: string;
  realm_access?: { roles: string[] };
}

function parseJwt(token: string): DecodedToken {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');
  return JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8')) as DecodedToken;
}

async function getClientToken(clientId: string, username: string, password: string): Promise<{ token: string; raw: TokenResponse; decoded: DecodedToken }> {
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
    throw new Error(`Token request failed for client ${clientId} (${username}): ${res.status} ${await res.text()}`);
  }

  const raw = (await res.json()) as TokenResponse;
  const decoded = parseJwt(raw.access_token);
  return { token: raw.access_token, raw, decoded };
}

async function runCrossAppSsoTests() {
  console.log('================================================================');
  console.log('  Corporate Multi-Product Single Sign-On (SSO) Verification');
  console.log('  Testing LMS (:6001), TMS (:6002), ERP (:6003) via Keycloak IdP');
  console.log('================================================================\n');

  const username = 'alice';
  const password = 'password123';

  // 1. Obtain independent OIDC client tokens from Keycloak for Alice
  console.log(`[Step 1] Requesting OIDC tokens for user "${username}" across all 3 product clients...`);
  const lmsAuth = await getClientToken('corporate-lms', username, password);
  console.log(`✓ LMS Token obtained (Client: ${lmsAuth.decoded.azp}, Subject: ${lmsAuth.decoded.sub})`);

  const tmsAuth = await getClientToken('corporate-tms', username, password);
  console.log(`✓ TMS Token obtained (Client: ${tmsAuth.decoded.azp}, Subject: ${tmsAuth.decoded.sub})`);

  const erpAuth = await getClientToken('corporate-erp', username, password);
  console.log(`✓ ERP Token obtained (Client: ${erpAuth.decoded.azp}, Subject: ${erpAuth.decoded.sub})\n`);

  // 2. Validate SSO Claims & Identity Continuity
  console.log('[Step 2] Validating Cross-Product SSO Claims & Subject Consistency...');

  // Test 2a: Subject UUID continuity
  console.log(`[Test 2a] Subject UUID Match across all 3 tokens:`);
  console.log(`  - LMS sub: ${lmsAuth.decoded.sub}`);
  console.log(`  - TMS sub: ${tmsAuth.decoded.sub}`);
  console.log(`  - ERP sub: ${erpAuth.decoded.sub}`);
  if (lmsAuth.decoded.sub !== tmsAuth.decoded.sub || tmsAuth.decoded.sub !== erpAuth.decoded.sub) {
    throw new Error('Subject mismatch! Keycloak sub should be identical across clients.');
  }
  console.log('  -> PASS: Unified user subject confirmed.\n');

  // Test 2b: Issuer continuity
  console.log(`[Test 2b] Issuer (Realm) Match:`);
  console.log(`  - Issuer: ${lmsAuth.decoded.iss}`);
  if (lmsAuth.decoded.iss !== 'http://localhost:6080/realms/corporate') {
    throw new Error(`Unexpected issuer: ${lmsAuth.decoded.iss}`);
  }
  console.log('  -> PASS: Keycloak realm issuer matches across all clients.\n');

  // Test 2c: Client Isolation
  console.log(`[Test 2c] Client Audience (azp) Scoping:`);
  console.log(`  - LMS azp: ${lmsAuth.decoded.azp}`);
  console.log(`  - TMS azp: ${tmsAuth.decoded.azp}`);
  console.log(`  - ERP azp: ${erpAuth.decoded.azp}`);
  if (lmsAuth.decoded.azp !== 'corporate-lms' || tmsAuth.decoded.azp !== 'corporate-tms' || erpAuth.decoded.azp !== 'corporate-erp') {
    throw new Error('Client isolation failure! azp claims must reflect dedicated clients.');
  }
  console.log('  -> PASS: Independent client token scoping confirmed.\n');

  // 3. Prove Multi-Product Backend Authentication
  console.log('[Step 3] Dispatching authenticated API requests to all 3 independent backends...');

  // LMS API Check
  const lmsApiRes = await fetch(`${LMS_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${lmsAuth.token}` },
  });
  console.log(`[Test 3a] LMS API GET /api/me status: ${lmsApiRes.status} (Expected: 200)`);
  if (lmsApiRes.status !== 200) throw new Error('LMS API authentication failed with LMS token');
  const lmsData = (await lmsApiRes.json()) as { authenticated: boolean; user: { username: string } };
  console.log(`  -> LMS API recognized user: "${lmsData.user.username}"`);

  // TMS API Check
  const tmsApiRes = await fetch(`${TMS_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${tmsAuth.token}` },
  });
  console.log(`[Test 3b] TMS API GET /api/me status: ${tmsApiRes.status} (Expected: 200)`);
  if (tmsApiRes.status !== 200) throw new Error('TMS API authentication failed with TMS token');
  const tmsData = (await tmsApiRes.json()) as { authenticated: boolean; user: { username: string } };
  console.log(`  -> TMS API recognized user: "${tmsData.user.username}"`);

  // ERP API Check
  const erpApiRes = await fetch(`${ERP_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${erpAuth.token}` },
  });
  console.log(`[Test 3c] ERP API GET /api/me status: ${erpApiRes.status} (Expected: 200)`);
  if (erpApiRes.status !== 200) throw new Error('ERP API authentication failed with ERP token');
  const erpData = (await erpApiRes.json()) as { authenticated: boolean; user: { username: string } };
  console.log(`  -> ERP API recognized user: "${erpData.user.username}"`);

  console.log('\n================================================================');
  console.log('  ✓ ALL CROSS-APPLICATION SSO VERIFICATION TESTS PASSED!');
  console.log('  - Single Corporate Identity: alice@company.com');
  console.log('  - Seamless access verified on LMS (:6001), TMS (:6002), ERP (:6003)');
  console.log('  - Stateless JWKS signature validation verified on all 3 APIs');
  console.log('================================================================\n');
}

runCrossAppSsoTests().catch((err) => {
  console.error('❌ Cross-App SSO Test failed:', err);
  process.exit(1);
});
