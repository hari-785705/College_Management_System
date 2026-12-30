const baseTemplate = ({ title, preheader = '', bodyHtml, ctaLabel, ctaUrl }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
  <span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(11,27,59,0.12);">
          <tr>
            <td style="background:linear-gradient(135deg,#0B1B3B 0%,#1F4287 55%,#6D28D9 100%);padding:28px 32px;color:#ffffff;">
              <h1 style="margin:0;font-size:20px;letter-spacing:0.4px;">Nexora Institute ERP</h1>
              <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Smart College Management System</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 16px;font-size:20px;color:#0B1B3B;">${title}</h2>
              <div style="font-size:15px;line-height:1.65;color:#334155;">
                ${bodyHtml}
              </div>
              ${
                ctaLabel && ctaUrl
                  ? `<div style="margin-top:28px;">
                      <a href="${ctaUrl}" style="display:inline-block;padding:12px 24px;border-radius:10px;background:linear-gradient(135deg,#2563EB,#6D28D9);color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;">${ctaLabel}</a>
                    </div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              This is an automated communication from Nexora Institute of Technology & Management ERP. Please do not reply directly to this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

module.exports = { baseTemplate };
