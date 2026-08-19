/**
 * Test Suite: Feature 42 - 9-Dot App Switcher (Waffle Menu)
 * Verifies component exports, product suite catalog, and integration across LMS, TMS, ERP, and Angular.
 */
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
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    process.exit(1);
  }
  passedTests++;
  console.log(`  ✓ ${message}`);
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('  Feature 42: 9-Dot App Switcher (Waffle Menu) Verification Suite');
  console.log('================================================================\n');

  // 1. Check Component File & Exports
  console.log('[Test 1: AppSwitcher Component in @corporate-sso/auth-client]');
  const appSwitcherPath = path.join(ROOT_DIR, 'packages/auth-client/src/components/AppSwitcher.tsx');
  const indexPath = path.join(ROOT_DIR, 'packages/auth-client/src/index.ts');

  assert(fs.existsSync(appSwitcherPath), 'File exists: packages/auth-client/src/components/AppSwitcher.tsx');
  assert(fs.existsSync(indexPath), 'File exists: packages/auth-client/src/index.ts');

  const switcherContent = fs.readFileSync(appSwitcherPath, 'utf-8');
  const indexContent = fs.readFileSync(indexPath, 'utf-8');

  assert(switcherContent.includes('export const AppSwitcher: React.FC'), 'AppSwitcher exports functional React component');
  assert(switcherContent.includes('export const SUITE_PRODUCTS: SuiteProduct[]'), 'AppSwitcher exports SUITE_PRODUCTS catalog');
  assert(indexContent.includes("export * from './components/AppSwitcher.js'"), 'auth-client index.ts re-exports AppSwitcher');

  // 2. Check Suite Product Catalog
  console.log('\n[Test 2: Corporate Suite Product Catalog & Port Mapping]');
  const expectedProducts = [
    { name: 'LMS', port: 6001, url: 'http://localhost:6001' },
    { name: 'TMS', port: 6002, url: 'http://localhost:6002' },
    { name: 'ERP', port: 6003, url: 'http://localhost:6003' },
    { name: 'Angular', port: 6004, url: 'http://localhost:6004' },
    { name: 'Keycloak', port: 6080, url: 'http://localhost:6080' },
  ];

  for (const prod of expectedProducts) {
    assert(switcherContent.includes(`port: ${prod.port}`), `SUITE_PRODUCTS contains ${prod.name} on Port ${prod.port}`);
    assert(switcherContent.includes(prod.url), `SUITE_PRODUCTS contains valid URL ${prod.url}`);
  }

  // 3. Check React Apps Mounting (LMS, TMS, ERP)
  console.log('\n[Test 3: React Frontends Mounting]');
  const lmsNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/lms-web/src/components/Navbar.tsx'), 'utf-8');
  const tmsNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/tms-web/src/components/Navbar.tsx'), 'utf-8');
  const erpNavbar = fs.readFileSync(path.join(ROOT_DIR, 'apps/erp-web/src/components/Navbar.tsx'), 'utf-8');

  assert(lmsNavbar.includes('<AppSwitcher currentApp="lms"'), 'LMS Navbar mounts AppSwitcher with currentApp="lms"');
  assert(tmsNavbar.includes('<AppSwitcher currentApp="tms"'), 'TMS Navbar mounts AppSwitcher with currentApp="tms"');
  assert(erpNavbar.includes('<AppSwitcher currentApp="erp"'), 'ERP Navbar mounts AppSwitcher with currentApp="erp"');

  // 4. Check Angular Portal Mounting
  console.log('\n[Test 4: Angular Portal Waffle Switcher]');
  const angularApp = fs.readFileSync(path.join(ROOT_DIR, 'apps/angular-web/src/app/app.component.ts'), 'utf-8');

  assert(angularApp.includes('angularAppSwitcherBtn'), 'Angular component defines 9-dot switcher button trigger');
  assert(angularApp.includes('angularAppSwitcherPopover'), 'Angular component defines suite app switcher popover');
  assert(angularApp.includes(':6001') && angularApp.includes(':6002') && angularApp.includes(':6003'), 'Angular app switcher lists LMS, TMS, and ERP');
  assert(angularApp.includes("e.key === 'Escape'"), 'Angular app switcher handles Escape key dismissal');

  // 5. Check Keyboard & Accessibility Handlers
  console.log('\n[Test 5: Keyboard Accessibility & Outside Click Dismissal]');
  assert(switcherContent.includes("e.key === 'Escape'"), 'React AppSwitcher closes on Escape key');
  assert(switcherContent.includes('handleClickOutside'), 'React AppSwitcher handles mousedown outside click');
  assert(switcherContent.includes('aria-label="App Switcher"'), 'React AppSwitcher includes accessibility aria-label');

  console.log('\n================================================================');
  console.log(`  All ${passedTests}/${totalTests} App Switcher Verification Tests Passed!`);
  console.log('================================================================\n');
}

runTestSuite().catch((err) => {
  console.error('\n❌ App Switcher test suite failed:', err);
  process.exit(1);
});
