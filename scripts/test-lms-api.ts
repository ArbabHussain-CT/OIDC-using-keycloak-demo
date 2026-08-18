import app from '../apps/lms-api/src/index.js';
import http from 'http';

async function getToken(username: string, password: string):Promise<string> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', 'corporate-lms');
  params.append('username', username);
  params.append('password', password);

  const res = await fetch('http://localhost:6080/realms/corporate/protocol/openid-connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to get token for ${username}: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function runTests() {
  console.log('[Test LMS API] Starting verification tests against http://localhost:6011...');
  let server: http.Server | null = null;

  // Check if port 6011 is already listening
  try {
    const check = await fetch('http://localhost:6011/health');
    if (check.ok) {
      console.log('[Test LMS API] Using already running LMS API instance on :6011');
    }
  } catch {
    server = http.createServer(app);
    await new Promise<void>((resolve) => server!.listen(6011, resolve));
    console.log('[Test LMS API] Started local server on http://localhost:6011');
  }

  try {
    // 1. Public Health Check
    const healthRes = await fetch('http://localhost:6011/health');
    console.log(`[Test 1] GET /health status: ${healthRes.status} (Expected: 200)`);
    if (healthRes.status !== 200) throw new Error('Health check failed');

    // 2. Unauthenticated /api/me
    const unauthRes = await fetch('http://localhost:6011/api/me');
    console.log(`[Test 2] GET /api/me without token: ${unauthRes.status} (Expected: 401)`);
    if (unauthRes.status !== 401) throw new Error('Expected 401 for unauthenticated request');

    // 3. Invalid token /api/me
    const invalidRes = await fetch('http://localhost:6011/api/me', {
      headers: { Authorization: 'Bearer invalid-token-string' },
    });
    console.log(`[Test 3] GET /api/me with invalid token: ${invalidRes.status} (Expected: 401)`);
    if (invalidRes.status !== 401) throw new Error('Expected 401 for invalid token');

    // 4. Authenticate Alice & Bob via Keycloak
    const aliceToken = await getToken('alice', 'password123');
    const bobToken = await getToken('bob', 'password123');
    console.log('[Test] Tokens obtained successfully from Keycloak for Alice and Bob');

    // 5. Alice /api/me
    const aliceMeRes = await fetch('http://localhost:6011/api/me', {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    const aliceMeData = (await aliceMeRes.json()) as { authenticated: boolean; user: { username: string; roles: string[] } };
    console.log(`[Test 4] GET /api/me (Alice): ${aliceMeRes.status}, user=${aliceMeData.user.username}, roles=${aliceMeData.user.roles.join(', ')}`);
    if (aliceMeRes.status !== 200 || aliceMeData.user.username !== 'alice') throw new Error('Alice /api/me failed');

    // 6. Alice GET /api/courses
    const aliceCoursesRes = await fetch('http://localhost:6011/api/courses', {
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    const aliceCoursesData = (await aliceCoursesRes.json()) as { count: number };
    console.log(`[Test 5] GET /api/courses (Alice): ${aliceCoursesRes.status}, count=${aliceCoursesData.count}`);
    if (aliceCoursesRes.status !== 200 || aliceCoursesData.count < 3) throw new Error('Alice GET /api/courses failed');

    // 7. Alice POST /api/courses (Should fail with 403 Forbidden because Alice lacks lms-admin)
    const alicePostRes = await fetch('http://localhost:6011/api/courses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${aliceToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'Unauthorized Course by Alice', category: 'Security' }),
    });
    console.log(`[Test 6] POST /api/courses (Alice - without lms-admin): ${alicePostRes.status} (Expected: 403)`);
    if (alicePostRes.status !== 403) throw new Error('Expected 403 for Alice POST /api/courses');

    // 8. Bob POST /api/courses (Should succeed with 201 Created because Bob has lms-admin)
    const bobPostRes = await fetch('http://localhost:6011/api/courses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bobToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'Advanced Cloud Security by Bob', category: 'Security' }),
    });
    const bobPostData = (await bobPostRes.json()) as { course: { title: string; createdBy: string } };
    console.log(`[Test 7] POST /api/courses (Bob - with lms-admin): ${bobPostRes.status} (Expected: 201), createdBy=${bobPostData.course?.createdBy}`);
    if (bobPostRes.status !== 201 || bobPostData.course?.createdBy !== 'bob') throw new Error('Bob POST /api/courses failed');

    console.log('\n========================================');
    console.log('✓ All 7 LMS API Security Verification Tests Passed!');
    console.log('========================================\n');
  } finally {
    if (server) {
      server.close();
    }
  }
}

runTests().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});
