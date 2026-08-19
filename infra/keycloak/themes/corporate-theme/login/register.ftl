<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Register - Corporate Suite Multi-Product Platform</title>
    <link rel="stylesheet" href="${url.resourcesPath}/css/corporate-sso.css">
</head>
<body>
    <div class="corporate-login-container">
        <div class="corporate-card">
            <!-- Brand Header -->
            <div class="brand-header">
                <div class="brand-icon-wrapper">🚀</div>
                <h1 class="brand-title">Create Platform Account</h1>
                <p class="brand-subtitle">Join the Corporate Multi-Product Ecosystem</p>
            </div>

            <!-- Error Banner -->
            <#if message?has_content && message.type == 'error'>
                <div style="background: #fee2e2; border: 1px solid #fecaca; color: #dc2626; padding: 0.65rem; border-radius: 8px; font-size: 0.825rem; margin-bottom: 1rem; text-align: center;">
                    ${message.summary}
                </div>
            </#if>

            <!-- Registration Type Toggle -->
            <div style="display: flex; background: #f1f5f9; padding: 0.25rem; border-radius: 8px; margin-bottom: 1.25rem;">
                <button type="button" id="tab-b2b" onclick="switchRegType('b2b')" style="flex: 1; padding: 0.45rem; border: none; border-radius: 6px; font-size: 0.8rem; font-weight: 700; background: white; color: #2563eb; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.08);">
                    🏢 B2B Company
                </button>
                <button type="button" id="tab-b2c" onclick="switchRegType('b2c')" style="flex: 1; padding: 0.45rem; border: none; border-radius: 6px; font-size: 0.8rem; font-weight: 700; background: transparent; color: #64748b; cursor: pointer;">
                    👤 B2C Personal
                </button>
            </div>

            <!-- Registration Form -->
            <form id="kc-register-form" action="${url.registrationAction}" method="post">
                <!-- B2B Organization Name Field -->
                <div id="company-field-group" class="form-group">
                    <label class="form-label" for="user.attributes.company_name">Company / Organization Name</label>
                    <input id="user.attributes.company_name" class="form-control" name="user.attributes.company_name" type="text" placeholder="e.g. Stark Industries LLC">
                </div>

                <div class="form-group">
                    <label class="form-label" for="firstName">First Name</label>
                    <input id="firstName" class="form-control" name="firstName" value="${(register.formData.firstName!'')}" type="text" placeholder="e.g. Tony" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="lastName">Last Name</label>
                    <input id="lastName" class="form-control" name="lastName" value="${(register.formData.lastName!'')}" type="text" placeholder="e.g. Stark" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="email">Work Email</label>
                    <input id="email" class="form-control" name="email" value="${(register.formData.email!'')}" type="email" autocomplete="email" placeholder="tony@stark.com" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="username">Choose Username</label>
                    <input id="username" class="form-control" name="username" value="${(register.formData.username!'')}" type="text" autocomplete="username" placeholder="e.g. tonystark" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="password">Create Password</label>
                    <input id="password" class="form-control" name="password" type="password" autocomplete="new-password" placeholder="••••••••" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="password-confirm">Confirm Password</label>
                    <input id="password-confirm" class="form-control" name="password-confirm" type="password" autocomplete="new-password" placeholder="••••••••" required>
                </div>

                <!-- Hidden registration type attribute -->
                <input type="hidden" id="reg-type-input" name="user.attributes.account_type" value="b2b">

                <button class="btn-primary" type="submit">
                    Create & Launch Workspace
                </button>
            </form>

            <div style="text-align: center; margin-top: 1.25rem; font-size: 0.825rem; color: #64748b;">
                Already have an account? 
                <a href="${url.loginUrl}" style="color: #2563eb; font-weight: 700; text-decoration: none;">
                    Sign In
                </a>
            </div>

            <div class="suite-footer">
                1-Click Provisioning for LMS, TMS, ERP & Cloud Workspaces
            </div>
        </div>
    </div>

    <script>
        function switchRegType(type) {
            const b2bBtn = document.getElementById('tab-b2b');
            const b2cBtn = document.getElementById('tab-b2c');
            const companyGroup = document.getElementById('company-field-group');
            const typeInput = document.getElementById('reg-type-input');

            if (type === 'b2b') {
                b2bBtn.style.background = 'white';
                b2bBtn.style.color = '#2563eb';
                b2bBtn.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                b2cBtn.style.background = 'transparent';
                b2cBtn.style.color = '#64748b';
                b2cBtn.style.boxShadow = 'none';
                companyGroup.style.display = 'block';
                typeInput.value = 'b2b';
            } else {
                b2cBtn.style.background = 'white';
                b2cBtn.style.color = '#2563eb';
                b2cBtn.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                b2bBtn.style.background = 'transparent';
                b2bBtn.style.color = '#64748b';
                b2bBtn.style.boxShadow = 'none';
                companyGroup.style.display = 'none';
                typeInput.value = 'b2c';
            }
        }
    </script>
</body>
</html>
