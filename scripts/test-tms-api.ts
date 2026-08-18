/**
 * Automated test suite for TMS Backend API Keycloak Token Verification
 * Probes http://localhost:6012 with and without real Keycloak OIDC tokens.
 */

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const TMS_API_URL = 'http://localhost:6012';

async function getAccessToken(username: string, password: string): Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', 'corporate-tms');
  params.append('username', username);
  params.append('password', password);

  const res = await fetch(KEYCLOAK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to obtain token for ${username}: ${res.status} ${await res.text()}`);
  }

  const data = await res.json() as { access_token: string };
  return data.access_token;
}

async function runTests() {
  console.log('[Test TMS API] Starting verification tests against http://localhost:6012...\n');

  // Test 1: Public health check
  const healthRes = await fetch(`${TMS_API_URL}/health`);
  console.log(`[Test 1] GET /health status: ${healthRes.status} (Expected: 200)`);
  if (healthRes.status !== 200) throw new Error('Health check failed');

  // Test 2: Missing token returns 401
  const unauthRes = await fetch(`${TMS_API_URL}/api/me`);
  console.log(`[Test 2] GET /api/me without token: ${unauthRes.status} (Expected: 401)`);
  if (unauthRes.status !== 401) throw new Error('Unauthenticated request was not rejected with 401');

  // Test 3: Invalid token returns 401
  const invalidRes = await fetch(`${TMS_API_URL}/api/me`, {
    headers: { Authorization: 'Bearer invalid.fake.token' },
  });
  console.log(`[Test 3] GET /api/me with invalid token: ${invalidRes.status} (Expected: 401)`);
  if (invalidRes.status !== 401) throw new Error('Invalid token was not rejected with 401');

  // Obtain real tokens from Keycloak
  console.log('\n[Test] Requesting tokens from Keycloak for Alice and Bob...');
  const aliceToken = await getAccessToken('alice', 'password123');
  const bobToken = await getAccessToken('bob', 'password123');
  console.log('[Test] Tokens obtained successfully from Keycloak for Alice and Bob\n');

  // Test 4: Alice profile inspection
  const aliceMeRes = await fetch(`${TMS_API_URL}/api/me`, {
    headers: { Authorization: `Bearer ${aliceToken}` },
  });
  const aliceMeData = await aliceMeRes.json() as { user: { username: string; roles: string[] } };
  console.log(`[Test 4] GET /api/me (Alice): ${aliceMeRes.status}, user=${aliceMeData.user.username}, roles=${aliceMeData.user.roles.join(', ')}`);
  if (aliceMeRes.status !== 200 || aliceMeData.user.username !== 'alice') {
    throw new Error('Alice /api/me token verification failed');
  }

  // Test 5: GET /api/tickets with Alice token
  const ticketsRes = await fetch(`${TMS_API_URL}/api/tickets`, {
    headers: { Authorization: `Bearer ${aliceToken}` },
  });
  const ticketsData = await ticketsRes.json() as { count: number; tickets: unknown[] };
  console.log(`[Test 5] GET /api/tickets (Alice): ${ticketsRes.status}, count=${ticketsData.count}`);
  if (ticketsRes.status !== 200 || !Array.isArray(ticketsData.tickets)) {
    throw new Error('GET /api/tickets failed');
  }

  // Test 6: POST /api/tickets with Alice token (any authenticated user can submit a ticket)
  const createTicketRes = await fetch(`${TMS_API_URL}/api/tickets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${aliceToken}`,
    },
    body: JSON.stringify({
      title: 'Automated Test Ticket by Alice',
      category: 'Software',
      priority: 'HIGH',
    }),
  });
  const createTicketData = await createTicketRes.json() as { ticket: { id: string; requester: string } };
  console.log(`[Test 6] POST /api/tickets (Alice): ${createTicketRes.status} (Expected: 201), requester=${createTicketData.ticket?.requester}`);
  if (createTicketRes.status !== 201 || createTicketData.ticket.requester !== 'alice') {
    throw new Error('POST /api/tickets failed');
  }

  // Test 7: Alice attempts PATCH /api/tickets/:id/dispatch without tms-admin (Expected: 403 Forbidden)
  const forbiddenPatchRes = await fetch(`${TMS_API_URL}/api/tickets/${createTicketData.ticket.id}/dispatch`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${aliceToken}`,
    },
    body: JSON.stringify({
      status: 'RESOLVED',
      assignedTo: 'Direct Assignment Test',
    }),
  });
  console.log(`[Test 7] PATCH /api/tickets/:id/dispatch (Alice - without tms-admin): ${forbiddenPatchRes.status} (Expected: 403)`);
  if (forbiddenPatchRes.status !== 403) {
    throw new Error(`Expected 403 Forbidden for Alice without tms-admin, got ${forbiddenPatchRes.status}`);
  }

  console.log('\n========================================');
  console.log('✓ All 7 TMS API Security Verification Tests Passed!');
  console.log('========================================\n');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
