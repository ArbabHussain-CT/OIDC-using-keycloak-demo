/**
 * Automated Verification Suite for Feature 40:
 * .NET 8 Web API Keycloak Integration
 */

import fs from 'fs';
import path from 'path';
import { createTokenVerifier } from '../packages/auth-server/src/index.js';

const DOTNET_API_DIR = path.resolve(__dirname, '../apps/dotnet-api');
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

async function runDotnetApiVerification() {
  console.log('================================================================');
  console.log('  🎯 Feature 40: .NET 8 Web API Keycloak Integration Suite');
  console.log('  Testing C# Project Structure, JwtBearer Setup & Pipeline Claims');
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
  console.log('[Test 1: .NET 8 Project Structure & Configuration Files]');
  const expectedFiles = [
    'DotnetApi.csproj',
    'Program.cs',
    'appsettings.json',
    'appsettings.Development.json',
    'Controllers/ReportsController.cs',
    'Dockerfile',
    'README.md',
  ];

  for (const file of expectedFiles) {
    const filePath = path.join(DOTNET_API_DIR, file);
    assert(fs.existsSync(filePath), `File exists: apps/dotnet-api/${file}`);
  }

  // 2. Project File & Package Reference Checks
  console.log('\n[Test 2: Csproj Package References]');
  const csprojContent = fs.readFileSync(path.join(DOTNET_API_DIR, 'DotnetApi.csproj'), 'utf-8');
  assert(csprojContent.includes('net8.0'), 'Target framework is net8.0');
  assert(csprojContent.includes('Microsoft.AspNetCore.Authentication.JwtBearer'), 'References Microsoft.AspNetCore.Authentication.JwtBearer NuGet package');

  // 3. Program.cs & JwtBearer Configuration Checks
  console.log('\n[Test 3: ASP.NET Core Program.cs Configuration]');
  const programContent = fs.readFileSync(path.join(DOTNET_API_DIR, 'Program.cs'), 'utf-8');
  assert(programContent.includes('AddJwtBearer'), 'Program.cs configures AddJwtBearer');
  assert(programContent.includes('NameClaimType = "preferred_username"'), 'Maps NameClaimType to preferred_username');
  assert(programContent.includes('RoleClaimType = "roles"'), 'Maps RoleClaimType to roles');
  assert(programContent.includes('RequireAuthorization()'), 'Minimal API endpoints use RequireAuthorization()');
  assert(programContent.includes('RequireManager'), 'Authorization policy RequireManager defined');

  // 4. Controller RBAC Annotations Check
  console.log('\n[Test 4: ReportsController.cs RBAC Annotations]');
  const controllerContent = fs.readFileSync(path.join(DOTNET_API_DIR, 'Controllers/ReportsController.cs'), 'utf-8');
  assert(controllerContent.includes('[Authorize]'), 'ReportsController decorated with [Authorize]');
  assert(controllerContent.includes('[Authorize(Roles = "manager")]'), 'Financial report restricted via [Authorize(Roles = "manager")]');

  // 5. Live Token Pipeline Simulation
  console.log('\n[Test 5: Live Keycloak Token Validation (.NET Pipeline Simulation)]');
  const verifier = createTokenVerifier({ keycloakUrl: KEYCLOAK_URL, realm: REALM });

  // Test Alice (Employee & Manager)
  const aliceAuth = await requestToken('alice');
  const aliceUser = await verifier.verifyToken(aliceAuth.access_token);
  assert(aliceUser.username === 'alice', 'Decoded username matches preferred_username="alice"');
  assert(verifier.hasRealmRole(aliceUser, 'manager'), 'Alice satisfies .NET [Authorize(Roles = "manager")] policy');

  // Test Bob (Employee only, not manager)
  const bobAuth = await requestToken('bob');
  const bobUser = await verifier.verifyToken(bobAuth.access_token);
  assert(bobUser.username === 'bob', 'Decoded username matches preferred_username="bob"');
  assert(verifier.hasRealmRole(bobUser, 'manager') === false, 'Bob correctly fails .NET [Authorize(Roles = "manager")] check');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} .NET API Integration Tests Passed!`);
  console.log('================================================================\n');
}

runDotnetApiVerification().catch((err) => {
  console.error('\n❌ .NET API test failed:', err);
  process.exit(1);
});
