import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'http://localhost:6080',
  realm: 'corporate',
  clientId: 'corporate-lms',
});

export default keycloak;
