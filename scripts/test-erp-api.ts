import app from '../apps/erp-api/src/index.js';
import http from 'http';

const KEYCLOAK_TOKEN_URL = 'http://localhost:6080/realms/corporate/protocol/openid-connect/token';
const ERP_API_URL = 'http://localhost:6013';

async function getAccessToken(username: string, password: string): Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', 'corporate-erp');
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

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function runTests() {
  console.log('[Test ERP API] Starting verification tests against http://localhost:6013...');
  let server: http.Server | null = null;

  // Check if port 6013 is already listening
  try {
    const check = await fetch(`${ERP_API_URL}/health`);
    if (check.ok) {
      console.log('[Test ERP API] Using already running ERP API instance on :6013');
    }
  } catch {
    server = http.createServer(app);
    await new Promise<void>((resolve) => server!.listen(6013, resolve));
    console.log('[Test ERP API] Started local server on http://localhost:6013');
  }

  try {
    // 1. Public Health Check
    const healthRes = await fetch(`${ERP_API_URL}/health`);
    console.log(`[Test 1] GET /health status: ${healthRes.status} (Expected: 200)`);
    if (healthRes.status !== 200) throw new Error('Health check failed');

    // 2. Unauthenticated /api/me
    const unauthRes = await fetch(`${ERP_API_URL}/api/me`);
    console.log(`[Test 2] GET /api/me without token: ${unauthRes.status} (Expected: 401)`);
    if (unauthRes.status !== 401) throw new Error('Unauthenticated request was not rejected with 401');

    // 3. Invalid token /api/me
    const invalidRes = await fetch(`${ERP_API_URL}/api/me`, {
      headers: { Authorization: 'Bearer invalid.fake.jwt.token' },
    });
    console.log(`[Test 3] GET /api/me with invalid token: ${invalidRes.status} (Expected: 401)`);
    if (invalidRes.status !== 401) throw new Error('Invalid token was not rejected with 401');

    // 4. Obtain real tokens from Keycloak for Alice and Charlie
    console.log('\n[Test] Requesting tokens from Keycloak for Alice and Charlie...');
    const aliceToken = await getAccessToken('alice', 'password123');
    const charlieToken = await getAccessToken('charlie', 'password123');
    console.log('[Test] Tokens obtained successfully from Keycloak for Alice and Charlie\n');

    // 5. Alice profile inspection
    const aliceMeRes = await fetch(`${ERP_API_URL}/api/me`, {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    const aliceMeData = (await aliceMeRes.json()) as { user: { username: string; roles: string[] } };
    console.log(`[Test 4] GET /api/me (Alice): ${aliceMeRes.status}, user=${aliceMeData.user?.username}, roles=${aliceMeData.user?.roles.join(', ')}`);
    if (aliceMeRes.status !== 200 || aliceMeData.user?.username !== 'alice') {
      throw new Error('Alice /api/me token verification failed');
    }

    // 6. Alice GET /api/requisitions
    const reqRes = await fetch(`${ERP_API_URL}/api/requisitions`, {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    const reqData = (await reqRes.json()) as { requisitions: unknown[]; total: number };
    console.log(`[Test 5] GET /api/requisitions (Alice): ${reqRes.status}, total=${reqData.total}`);
    if (reqRes.status !== 200 || !Array.isArray(reqData.requisitions)) {
      throw new Error('GET /api/requisitions failed');
    }

    // 7. Alice POST /api/requisitions (any corporate user can submit a requisition)
    const postReqRes = await fetch(`${ERP_API_URL}/api/requisitions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
      body: JSON.stringify({
        title: 'New Hardware Terminals for Testing',
        department: 'Engineering',
        amount: 3200.00,
        vendor: 'Acme Hardware Inc',
      }),
    });
    const postReqData = (await postReqRes.json()) as { requisition: { id: string; requester: string } };
    console.log(`[Test 6] POST /api/requisitions (Alice): ${postReqRes.status} (Expected: 201), requester=${postReqData.requisition?.requester}`);
    if (postReqRes.status !== 201 || postReqData.requisition?.requester !== 'alice') {
      throw new Error('POST /api/requisitions failed');
    }

    // 8. Alice GET /api/ledger (Should fail with 403 Forbidden because Alice lacks erp-admin)
    const aliceLedgerRes = await fetch(`${ERP_API_URL}/api/ledger`, {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    console.log(`[Test 7] GET /api/ledger (Alice - without erp-admin): ${aliceLedgerRes.status} (Expected: 403)`);
    if (aliceLedgerRes.status !== 403) {
      throw new Error(`Expected 403 Forbidden for Alice GET /api/ledger, got ${aliceLedgerRes.status}`);
    }

    // 9. Charlie GET /api/ledger (Should succeed with 200 because Charlie has erp-admin)
    const charlieLedgerRes = await fetch(`${ERP_API_URL}/api/ledger`, {
      headers: { Authorization: `Bearer ${charlieToken}` },
    });
    const charlieLedgerData = (await charlieLedgerRes.json()) as { ledger: unknown[]; totalEntries: number };
    console.log(`[Test 8] GET /api/ledger (Charlie - with erp-admin): ${charlieLedgerRes.status} (Expected: 200), total=${charlieLedgerData.totalEntries}`);
    if (charlieLedgerRes.status !== 200 || !Array.isArray(charlieLedgerData.ledger)) {
      throw new Error('Charlie GET /api/ledger failed');
    }

    // 10. Charlie POST /api/ledger (Should succeed with 201 because Charlie has erp-admin)
    const charliePostRes = await fetch(`${ERP_API_URL}/api/ledger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${charlieToken}`,
      },
      body: JSON.stringify({
        account: 'GL-6100 (R&D)',
        description: 'Keycloak SSO Integration Phase 1 Development',
        amount: 15000.00,
        type: 'DEBIT',
        department: 'Engineering',
      }),
    });
    const charliePostData = (await charliePostRes.json()) as { entry: { id: string; approvedBy: string } };
    console.log(`[Test 9] POST /api/ledger (Charlie - with erp-admin): ${charliePostRes.status} (Expected: 201), approvedBy=${charliePostData.entry?.approvedBy}`);
    if (charliePostRes.status !== 201 || charliePostData.entry?.approvedBy !== 'charlie') {
      throw new Error('Charlie POST /api/ledger failed');
    }

    console.log('\n========================================');
    console.log('✓ All 9 ERP API Security Verification Tests Passed!');
    console.log('========================================\n');
  } finally {
    if (server) {
      server.close();
    }
  }
}

runTests().catch((err) => {
  console.error('❌ Test run failed:', err);
  process.exit(1);
});
