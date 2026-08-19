/**
 * Automated Verification Suite for Feature 41:
 * Angular Frontend Keycloak SSO Integration
 */

import fs from 'fs';
import path from 'path';

const ANGULAR_DIR = path.resolve(__dirname, '../apps/angular-web');
const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:6080';
const REALM = 'corporate';
const TOKEN_URL = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;

async function requestToken(username: string, password: string = 'password123') {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('client_id', 'corporate-lms');
  params.append('username', username);
  params.append('password', password);
  params.append('scope', 'openid profile email');

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to get token for ${username}: ${res.status}`);
  }

  return (await res.json()) as { access_token: string };
}

async function runAngularVerification() {
  console.log('================================================================');
  console.log('  🎯 Feature 41: Angular Keycloak SSO Integration Suite');
  console.log('  Testing Standalone SPA Config, Guard Logic & Live OIDC');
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

  // 1. File Structure Checks
  console.log('[Test 1: Angular Application Files & Structure]');
  const expectedFiles = [
    'package.json',
    'tsconfig.json',
    'index.html',
    'src/main.ts',
    'src/app/app.config.ts',
    'src/app/guards/auth.guard.ts',
    'src/app/services/api.service.ts',
    'src/app/components/dashboard.component.ts',
    'src/app/app.component.ts',
    'src/assets/silent-check-sso.html',
    'public/silent-check-sso.html',
    'README.md',
  ];

  for (const file of expectedFiles) {
    const filePath = path.join(ANGULAR_DIR, file);
    assert(fs.existsSync(filePath), `File exists: apps/angular-web/${file}`);
  }

  // 2. App Config & OIDC PKCE Check
  console.log('\n[Test 2: Angular Keycloak App Config]');
  const configContent = fs.readFileSync(path.join(ANGULAR_DIR, 'src/app/app.config.ts'), 'utf-8');
  assert(configContent.includes("onLoad: 'check-sso'"), 'Config specifies onLoad check-sso');
  assert(configContent.includes("pkceMethod: 'S256'"), 'Config specifies PKCE S256 method');
  assert(configContent.includes('silentCheckSsoRedirectUri'), 'Config specifies silentCheckSsoRedirectUri');

  // 3. Route Guard Checks
  console.log('\n[Test 3: Keycloak Route Guard Logic]');
  const guardContent = fs.readFileSync(path.join(ANGULAR_DIR, 'src/app/guards/auth.guard.ts'), 'utf-8');
  assert(guardContent.includes('canActivate'), 'AuthGuard defines canActivate');
  assert(guardContent.includes('realmAccess?.roles'), 'AuthGuard checks realmAccess.roles');

  // 4. HTTP Interceptor & API Service Checks
  console.log('\n[Test 4: HTTP Interceptor & API Service]');
  const apiServiceContent = fs.readFileSync(path.join(ANGULAR_DIR, 'src/app/services/api.service.ts'), 'utf-8');
  assert(apiServiceContent.includes('Authorization'), 'ApiService injects Authorization header');
  assert(apiServiceContent.includes('updateToken(30)'), 'ApiService refreshes token within 30s expiry');

  // 5. Silent Check SSO Callback HTML
  console.log('\n[Test 5: Silent SSO Iframe Callback HTML]');
  const iframeContent = fs.readFileSync(path.join(ANGULAR_DIR, 'src/assets/silent-check-sso.html'), 'utf-8');
  assert(iframeContent.includes('parent.postMessage'), 'silent-check-sso.html dispatches parent postMessage');

  // 6. Live Token Compatibility
  console.log('\n[Test 6: Live Keycloak OIDC Authentication]');
  const aliceToken = await requestToken('alice');
  assert(typeof aliceToken.access_token === 'string' && aliceToken.access_token.length > 50, 'Obtained valid live access token for Alice');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} Angular Keycloak Integration Tests Passed!`);
  console.log('================================================================\n');
}

runAngularVerification().catch((err) => {
  console.error('\n❌ Angular verification failed:', err);
  process.exit(1);
});
