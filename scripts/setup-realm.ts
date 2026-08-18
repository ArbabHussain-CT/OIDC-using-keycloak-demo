import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:6080';
const ADMIN_USER = process.env.KEYCLOAK_ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin_password';

async function getAdminToken(): Promise<string> {
  const tokenUrl = `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`;
  const body = new URLSearchParams({
    client_id: 'admin-cli',
    username: ADMIN_USER,
    password: ADMIN_PASSWORD,
    grant_type: 'password',
  });

  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to obtain Keycloak admin token: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

async function setupRealm() {
  console.log(`[Keycloak Setup] Connecting to ${KEYCLOAK_URL}...`);

  const token = await getAdminToken();
  console.log('[Keycloak Setup] Admin authentication successful.');

  const realmFilePath = path.resolve(__dirname, '../infra/keycloak/corporate-realm.json');
  const realmData = JSON.parse(fs.readFileSync(realmFilePath, 'utf-8'));
  const realmName = realmData.realm || 'corporate';

  // Check if realm exists
  const realmCheckRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (realmCheckRes.status === 404) {
    console.log(`[Keycloak Setup] Realm "${realmName}" not found. Creating realm from schema...`);
    const createRes = await fetch(`${KEYCLOAK_URL}/admin/realms`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(realmData),
    });

    if (!createRes.ok && createRes.status !== 201) {
      const err = await createRes.text();
      throw new Error(`Failed to create realm: ${createRes.status} ${err}`);
    }
    console.log(`[Keycloak Setup] Realm "${realmName}" created successfully.`);
  } else if (realmCheckRes.ok) {
    console.log(`[Keycloak Setup] Realm "${realmName}" exists. Verifying roles, clients, and users...`);

    // 1. Ensure roles exist
    for (const role of realmData.roles?.realm || []) {
      const roleCheck = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/roles/${role.name}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (roleCheck.status === 404) {
        await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/roles`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(role),
        });
        console.log(`[Keycloak Setup] Created role: ${role.name}`);
      }
    }

    // 2. Ensure clients exist & are synchronized
    for (const client of realmData.clients || []) {
      const clientCheck = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/clients?clientId=${client.clientId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const existingClients = (await clientCheck.json()) as Array<{ id: string; clientId: string }>;

      if (existingClients.length === 0) {
        const createClientRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/clients`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(client),
        });
        if (createClientRes.status === 201 || createClientRes.ok) {
          console.log(`[Keycloak Setup] Created client: ${client.clientId}`);
        }
      } else {
        const internalId = existingClients[0].id;
        await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/clients/${internalId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(client),
        });
        console.log(`[Keycloak Setup] Synchronized client: ${client.clientId}`);
      }
    }

    // 3. Ensure users exist
    for (const user of realmData.users || []) {
      const userCheck = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/users?username=${user.username}&exact=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const existingUsers = (await userCheck.json()) as Array<{ id: string; username: string }>;

      let userId = existingUsers[0]?.id;
      if (!userId) {
        const createRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/users`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            enabled: user.enabled,
            emailVerified: user.emailVerified,
            credentials: user.credentials,
          }),
        });

        if (createRes.status === 201) {
          const location = createRes.headers.get('Location');
          userId = location?.substring(location.lastIndexOf('/') + 1);
          console.log(`[Keycloak Setup] Created user: ${user.username}`);
        }
      }

      // Assign realm roles if userId is present
      if (userId && user.realmRoles && user.realmRoles.length > 0) {
        const rolesToAssign: Array<{ id: string; name: string }> = [];
        for (const roleName of user.realmRoles) {
          const roleRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/roles/${roleName}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (roleRes.ok) {
            const roleObj = (await roleRes.json()) as { id: string; name: string };
            rolesToAssign.push({ id: roleObj.id, name: roleObj.name });
          }
        }

        if (rolesToAssign.length > 0) {
          await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/users/${userId}/role-mappings/realm`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(rolesToAssign),
          });
        }
      }
    }
  }

  // Fetch summary report
  const rolesRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/roles`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const roles = (await rolesRes.json()) as Array<{ name: string }>;
  const clientsRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/clients`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const clients = (await clientsRes.json()) as Array<{ clientId: string }>;
  const usersRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${realmName}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const users = (await usersRes.json()) as Array<{ username: string; email: string }>;

  const customClients = clients.filter(
    (c) => !c.clientId.startsWith('account') && !c.clientId.startsWith('admin') && !c.clientId.startsWith('broker') && !c.clientId.startsWith('realm-management')
  );

  console.log('\n========================================');
  console.log(`Corporate Realm: ${realmName} (Active)`);
  console.log(`Clients (${customClients.length}): ${customClients.map((c) => c.clientId).join(', ')}`);
  console.log(`Roles (${roles.length}): ${roles.map((r) => r.name).join(', ')}`);
  console.log(`Users (${users.length}): ${users.map((u) => u.username).join(', ')}`);
  console.log('========================================\n');
}

setupRealm().catch((err) => {
  console.error('[Keycloak Setup Error]', err.message);
  process.exit(1);
});
