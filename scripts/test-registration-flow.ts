import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, message: string) {
  totalTests++;
  if (condition) {
    console.log(`  ✓ ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    process.exitCode = 1;
  }
}

console.log('================================================================');
console.log('  Feature 45: Custom Keycloak Theme & Registration Test Suite');
console.log('================================================================');

// 1. Custom Theme Files Existence
console.log('\n[Test 1: Keycloak Corporate Theme Files]');
const themeDir = path.join(ROOT_DIR, 'infra/keycloak/themes/corporate-theme/login');
assert(fs.existsSync(path.join(themeDir, 'theme.properties')), 'theme.properties exists');
assert(fs.existsSync(path.join(themeDir, 'login.ftl')), 'login.ftl FreeMarker template exists');
assert(fs.existsSync(path.join(themeDir, 'register.ftl')), 'register.ftl FreeMarker template exists');
assert(fs.existsSync(path.join(themeDir, 'resources/css/corporate-sso.css')), 'corporate-sso.css stylesheet exists');

// 2. FreeMarker Template Content Assertions
console.log('\n[Test 2: FreeMarker Template Structure & Features]');
const loginFtl = fs.readFileSync(path.join(themeDir, 'login.ftl'), 'utf-8');
assert(loginFtl.includes('Corporate SSO Suite'), 'login.ftl contains Corporate SSO Suite branding');
assert(loginFtl.includes('fillPersona(\'alice\''), 'login.ftl contains Alice 1-click quick-fill persona');
assert(loginFtl.includes('fillPersona(\'bob\''), 'login.ftl contains Bob 1-click quick-fill persona');
assert(loginFtl.includes('fillPersona(\'charlie\''), 'login.ftl contains Charlie 1-click quick-fill persona');
assert(loginFtl.includes('registrationUrl'), 'login.ftl links to self-service registration URL');

const regFtl = fs.readFileSync(path.join(themeDir, 'register.ftl'), 'utf-8');
assert(regFtl.includes('Create Platform Account'), 'register.ftl contains Create Platform Account header');
assert(regFtl.includes('user.attributes.company_name'), 'register.ftl contains B2B Company Name custom attribute input');
assert(regFtl.includes('user.attributes.account_type'), 'register.ftl contains B2B/B2C account type attribute input');
assert(regFtl.includes('switchRegType'), 'register.ftl includes interactive B2B vs B2C toggle handler');

// 3. Infrastructure & Realm Theme Mount Configuration
console.log('\n[Test 3: Docker Compose & Realm Configuration]');
const dockerCompose = fs.readFileSync(path.join(ROOT_DIR, 'docker-compose.yml'), 'utf-8');
assert(dockerCompose.includes('./infra/keycloak/themes:/opt/keycloak/themes'), 'docker-compose.yml mounts themes directory into Keycloak container');

const realmJson = fs.readFileSync(path.join(ROOT_DIR, 'infra/keycloak/corporate-realm.json'), 'utf-8');
assert(realmJson.includes('"registrationAllowed": true'), 'corporate-realm.json sets registrationAllowed to true');
assert(realmJson.includes('"loginTheme": "corporate-theme"'), 'corporate-realm.json configures loginTheme as corporate-theme');

// 4. In-App Registration & Team Invite Modals
console.log('\n[Test 4: Auth-Client Components & Exports]');
const authClientIndex = fs.readFileSync(path.join(ROOT_DIR, 'packages/auth-client/src/index.ts'), 'utf-8');
assert(authClientIndex.includes('RegistrationModal'), 'auth-client exports RegistrationModal');
assert(authClientIndex.includes('TeamInviteModal'), 'auth-client exports TeamInviteModal');

const wsSelector = fs.readFileSync(path.join(ROOT_DIR, 'packages/auth-client/src/components/WorkspaceSelector.tsx'), 'utf-8');
assert(wsSelector.includes('RegistrationModal'), 'WorkspaceSelector mounts RegistrationModal');
assert(wsSelector.includes('TeamInviteModal'), 'WorkspaceSelector mounts TeamInviteModal');
assert(wsSelector.includes('getAllWorkspaces'), 'WorkspaceSelector exports dynamic workspace catalog aggregator');
assert(wsSelector.includes('+ Invite Team Members'), 'WorkspaceSelector contains Invite Team Members action for org admins');
assert(wsSelector.includes('+ Create New Workspace'), 'WorkspaceSelector contains Create New Workspace action');

// 5. Frontend Navbar Registration Links
console.log('\n[Test 5: Frontend Navbar Registration Integration]');
const lmsNav = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/components/Navbar.tsx'), 'utf-8');
assert(lmsNav.includes('Register / Free Trial'), 'LMS Navbar renders Register / Free Trial button when logged out');

const tmsNav = fs.readFileSync(path.join(ROOT_DIR, 'apps/tms-web/src/components/Navbar.tsx'), 'utf-8');
assert(tmsNav.includes('Register / Free Trial'), 'TMS Navbar renders Register / Free Trial button when logged out');

const erpNav = fs.readFileSync(path.join(ROOT_DIR, 'apps/erp-web/src/components/Navbar.tsx'), 'utf-8');
assert(erpNav.includes('Register / Free Trial'), 'ERP Navbar renders Register / Free Trial button when logged out');

const angApp = fs.readFileSync(path.join(ROOT_DIR, 'apps/angular-web/src/app/app.component.ts'), 'utf-8');
assert(angApp.includes('Register / Free Trial'), 'Angular Navbar renders Register / Free Trial button when logged out');

console.log('\n================================================================');
console.log(`  All ${passedTests}/${totalTests} Theme & Registration Tests Passed!`);
console.log('================================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
