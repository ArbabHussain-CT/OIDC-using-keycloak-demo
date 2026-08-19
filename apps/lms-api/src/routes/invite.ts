import { Router, Request, Response } from 'express';
import net from 'net';
import { recordUserTenantMembership } from '@corporate-sso/shared-types';

export const inviteRouter = Router();

export interface SendEmailOptions {
  from: string;
  to: string;
  subject: string;
  html: string;
  text?: string;
  smtpHost?: string;
  smtpPort?: number;
}

export function sendSmtpEmail(options: SendEmailOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const host = options.smtpHost || process.env.SMTP_HOST || '127.0.0.1';
    const port = options.smtpPort || Number(process.env.SMTP_PORT) || 6025;

    const socket = net.createConnection({ host, port }, () => {
      // Connected
    });

    socket.setTimeout(4000);
    socket.setEncoding('utf-8');

    const boundary = '----=_Part_' + Date.now() + '_' + Math.random().toString(36).substring(2);
    const mimeMessage = [
      `From: ${options.from}`,
      `To: ${options.to}`,
      `Subject: ${options.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      options.text || options.html.replace(/<[^>]+>/g, ''),
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=utf-8`,
      ``,
      options.html,
      ``,
      `--${boundary}--`,
      `.`,
    ].join('\r\n');

    let step = 0;

    socket.on('data', (data) => {
      const code = parseInt(data.toString().substring(0, 3), 10);
      if (code >= 400) {
        socket.end();
        resolve(false);
        return;
      }

      if (step === 0 && code === 220) {
        socket.write(`HELO localhost\r\n`);
        step++;
      } else if (step === 1 && code === 250) {
        socket.write(`MAIL FROM:<${options.from}>\r\n`);
        step++;
      } else if (step === 2 && code === 250) {
        socket.write(`RCPT TO:<${options.to}>\r\n`);
        step++;
      } else if (step === 3 && code === 250) {
        socket.write(`DATA\r\n`);
        step++;
      } else if (step === 4 && code === 354) {
        socket.write(mimeMessage + '\r\n');
        step++;
      } else if (step === 5 && code === 250) {
        socket.write(`QUIT\r\n`);
        resolve(true);
      }
    });

    socket.on('error', (err) => {
      console.warn('[Invite Email SMTP Info]:', err.message);
      resolve(false);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

inviteRouter.post('/', async (req: Request, res: Response) => {
  const { email, role, organizationName, tenantId, inviter: bodyInviter } = req.body;
  const inviter = req.user?.username || bodyInviter || 'Team Admin';

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    res.status(400).json({ error: 'BadRequest', message: 'A valid email address is required.' });
    return;
  }

  const orgName = organizationName || 'Corporate Workspace';
  const roleName = role === 'org_admin' ? 'Organization Administrator' : 'Team Member';
  const magicLink = `http://localhost:6001/?invited_org=${encodeURIComponent(tenantId || 'org_acme_101')}&invitee=${encodeURIComponent(email)}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px;">
        <span style="font-size: 42px;">🏰</span>
        <h1 style="color: #0f172a; font-size: 22px; margin: 8px 0 0;">Corporate Single Sign-On</h1>
        <p style="color: #64748b; font-size: 14px; margin: 4px 0 0;">Multi-Product SSO Ecosystem</p>
      </div>

      <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
        <h2 style="color: #1d4ed8; font-size: 16px; margin: 0 0 8px;">You're Invited to Join <strong>${orgName}</strong>!</h2>
        <p style="color: #334155; font-size: 14px; margin: 0; line-height: 1.5;">
          <strong>${inviter}</strong> has invited you to join the <strong>${orgName}</strong> organization as an <strong>${roleName}</strong>.
        </p>
      </div>

      <div style="margin-bottom: 24px; text-align: center;">
        <a href="${magicLink}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px; box-shadow: 0 2px 6px rgba(37,99,235,0.3);">
          Accept Invitation & Launch SSO
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
        Once accepted, you will have instant 1-click access across LMS (:6001), TMS (:6002), ERP (:6003), and Angular (:6004).
      </p>
    </div>
  `;

  const assignedTenantId = tenantId || 'org_beta_202';
  recordUserTenantMembership(email.trim(), assignedTenantId);

  const sent = await sendSmtpEmail({
    from: 'sso-noreply@company.com',
    to: email.trim(),
    subject: `You're invited to join ${orgName} on Corporate SSO`,
    html,
  });

  res.status(200).json({
    success: true,
    sentToMailHog: sent,
    recipient: email.trim(),
    organization: orgName,
    role: roleName,
    inviter,
    mailhogInboxUrl: 'http://localhost:6085',
  });
});
