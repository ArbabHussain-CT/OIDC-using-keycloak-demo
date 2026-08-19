import { getKeycloakInstance, initializeKeycloak } from './app/app.config';
import { AppComponent } from './app/app.component';

async function bootstrap() {
  // 1. Initial render
  AppComponent.init();

  // 2. Initialize Keycloak OIDC
  const keycloak = getKeycloakInstance();
  await initializeKeycloak(keycloak);

  // 3. Update render with authenticated session
  AppComponent.init();
}

bootstrap().catch((err) => {
  console.error('[Angular Bootstrap] Error:', err);
  AppComponent.init();
});
