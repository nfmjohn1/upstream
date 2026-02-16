import { sendEmail } from "./resend";
import type { UserRole } from "@/types/database";

const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  manager: "Manager",
  front_desk: "Front Desk",
  guide: "Guide",
  kitchen: "Kitchen",
};

export async function sendStaffInviteEmail(opts: {
  to: string;
  inviterName: string;
  lodgeName: string;
  role: UserRole;
  token: string;
}) {
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${opts.token}`;
  const roleLabel = ROLE_LABELS[opts.role];

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#f5f0e8;font-family:'Source Serif 4',Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f0e8;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #ece6d9;border-radius:2px;">
          <!-- Header -->
          <tr>
            <td style="background-color:#1a1f16;padding:32px 40px;text-align:center;">
              <span style="font-family:'Playfair Display',Georgia,serif;font-size:24px;letter-spacing:0.15em;color:#c4a265;text-transform:uppercase;">
                Upstream
              </span>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:22px;color:#1a1f16;margin:0 0 16px;">
                You&rsquo;ve Been Invited
              </h1>
              <p style="font-size:15px;line-height:1.6;color:#1a1f16;margin:0 0 12px;">
                <strong>${opts.inviterName}</strong> has invited you to join
                <strong>${opts.lodgeName}</strong> on Upstream as a
                <strong>${roleLabel}</strong>.
              </p>
              <p style="font-size:14px;line-height:1.6;color:#6b6560;margin:0 0 28px;">
                Click below to create your account and get started. This invitation expires in 7 days.
              </p>
              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
                <tr>
                  <td style="background-color:#c4a265;border-radius:2px;">
                    <a href="${inviteUrl}" style="display:inline-block;padding:14px 32px;font-family:'Playfair Display',Georgia,serif;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#1a1f16;text-decoration:none;">
                      Accept Invitation
                    </a>
                  </td>
                </tr>
              </table>
              <p style="font-size:12px;line-height:1.6;color:#8b8578;margin:28px 0 0;text-align:center;">
                Or copy this link: ${inviteUrl}
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #ece6d9;text-align:center;">
              <p style="font-size:11px;color:#8b8578;margin:0;letter-spacing:0.05em;text-transform:uppercase;">
                Upstream &mdash; The Premier Fly Fishing Lodge Platform
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendEmail({
    to: opts.to,
    subject: `You're invited to join ${opts.lodgeName} on Upstream`,
    html,
  });
}
