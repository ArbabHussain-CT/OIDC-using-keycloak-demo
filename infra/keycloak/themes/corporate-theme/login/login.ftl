<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sign In - Corporate Suite Single Sign-On</title>
    <link rel="stylesheet" href="${url.resourcesPath}/css/corporate-sso.css">
</head>
<body>
    <div class="corporate-login-container">
        <div class="corporate-card">
            <!-- Brand Header -->
            <div class="brand-header">
                <div class="brand-icon-wrapper">🏰</div>
                <h1 class="brand-title">Corporate SSO Suite</h1>
                <p class="brand-subtitle">Centralized Identity & Single Sign-On</p>
            </div>

            <!-- Error Banner -->
            <#if message?has_content && message.type == 'error'>
                <div style="background: #fee2e2; border: 1px solid #fecaca; color: #dc2626; padding: 0.65rem; border-radius: 8px; font-size: 0.825rem; margin-bottom: 1rem; text-align: center;">
                    ${message.summary}
                </div>
            </#if>

            <!-- Login Form -->
            <form id="kc-form-login" onsubmit="login.disabled = true; return true;" action="${url.loginAction}" method="post">
                <div class="form-group">
                    <label class="form-label" for="username">Corporate Username or Email</label>
                    <input id="username" class="form-control" name="username" value="${(login.username!'')}" type="text" autofocus autocomplete="username" placeholder="e.g. alice, bob, or charlie" required>
                </div>

                <div class="form-group">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <label class="form-label" for="password">Password</label>
                        <#if realm.resetPasswordAllowed>
                            <a href="${url.loginResetCredentialsUrl}" style="font-size: 0.75rem; color: #2563eb; text-decoration: none;">Forgot?</a>
                        </#if>
                    </div>
                    <input id="password" class="form-control" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required>
                </div>

                <button class="btn-primary" name="login" id="kc-login" type="submit">
                    Sign In to Corporate Suite
                </button>
            </form>

            <!-- 1-Click Persona Quick Fill -->
            <div class="persona-quickfill">
                <div class="persona-title">Demo Personas (Click to Quick-Fill)</div>
                <div class="persona-btn-group">
                    <button type="button" class="persona-btn" onclick="fillPersona('alice', 'alice123')">
                        👩‍💼 Alice (Admin)
                    </button>
                    <button type="button" class="persona-btn" onclick="fillPersona('bob', 'bob123')">
                        👨‍🔧 Bob (Manager)
                    </button>
                    <button type="button" class="persona-btn" onclick="fillPersona('charlie', 'charlie123')">
                        🧑‍💻 Charlie (Staff)
                    </button>
                </div>
            </div>

            <!-- Self-Service Registration Link -->
            <#if realm.registrationAllowed>
                <div style="text-align: center; margin-top: 1.25rem; font-size: 0.825rem; color: #64748b;">
                    New to the suite? 
                    <a href="${url.registrationUrl}" style="color: #2563eb; font-weight: 700; text-decoration: none;">
                        Create Organization or Account
                    </a>
                </div>
            </#if>

            <div class="suite-footer">
                Securing LMS (:6001) • TMS (:6002) • ERP (:6003) • Angular (:6004)
            </div>
        </div>
    </div>

    <script>
        function fillPersona(username, password) {
            document.getElementById('username').value = username;
            document.getElementById('password').value = password;
        }
    </script>
</body>
</html>
