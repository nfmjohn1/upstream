// ---------------------------------------------------------------------------
// Invoice email — inline-styled HTML matching Upstream aesthetic
// ---------------------------------------------------------------------------

export interface InvoiceEmailOptions {
  lodgeName: string;
  lodgeLocation: string | null;
  lodgePhone: string | null;
  lodgeEmail: string | null;
  guestName: string;
  invoiceNumber: string;
  checkIn: string;
  checkOut: string;
  roomName: string | null;
  totalAmount: number;
  totalPayments: number;
  balanceDue: number;
}

// Shared style snippets (same as templates.ts)
const headingStyle =
  "font-family:'Playfair Display',Georgia,serif;font-size:20px;font-weight:600;color:#1a1f16;margin:0 0 16px;";
const bodyStyle =
  "font-size:15px;line-height:1.7;color:#2c3527;margin:0 0 16px;";
const labelStyle =
  "font-size:11px;color:#8b8578;text-transform:uppercase;letter-spacing:0.08em;padding:6px 16px;font-family:'Source Serif 4',Georgia,serif;";
const valueStyle =
  "font-size:14px;color:#1a1f16;padding:6px 16px;font-family:'IBM Plex Mono',monospace;";
const dividerStyle =
  "border:none;border-top:1px solid #e0d8cb;margin:24px 0;";

function fmt(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildInvoiceEmailHtml(opts: InvoiceEmailOptions): string {
  const {
    lodgeName,
    lodgeLocation,
    lodgePhone,
    lodgeEmail,
    guestName,
    invoiceNumber,
    checkIn,
    checkOut,
    roomName,
    totalAmount,
    totalPayments,
    balanceDue,
  } = opts;

  const content = `
    <h2 style="${headingStyle}">Invoice ${invoiceNumber}</h2>
    <p style="${bodyStyle}">Dear ${guestName},</p>
    <p style="${bodyStyle}">Please find below a summary of charges for your stay at ${lodgeName}.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
      <tr style="background-color:#faf7f2;">
        <td style="${labelStyle}">Invoice No.</td>
        <td style="${valueStyle}">${invoiceNumber}</td>
      </tr>
      <tr>
        <td style="${labelStyle}">Check-in</td>
        <td style="${valueStyle}">${checkIn}</td>
      </tr>
      <tr style="background-color:#faf7f2;">
        <td style="${labelStyle}">Check-out</td>
        <td style="${valueStyle}">${checkOut}</td>
      </tr>
      ${roomName ? `<tr><td style="${labelStyle}">Room</td><td style="${valueStyle}">${roomName}</td></tr>` : ""}
    </table>

    <hr style="${dividerStyle}" />

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
      <tr style="background-color:#faf7f2;">
        <td style="${labelStyle}">Total Charges</td>
        <td style="${valueStyle}">${fmt(totalAmount)}</td>
      </tr>
      <tr>
        <td style="${labelStyle}">Payments Received</td>
        <td style="${valueStyle}">${fmt(totalPayments)}</td>
      </tr>
      <tr style="background-color:#faf7f2;">
        <td style="${labelStyle}">Balance Due</td>
        <td style="${valueStyle} font-weight:600;${balanceDue > 0 ? "color:#b91c1c;" : "color:#16a34a;"}">${balanceDue > 0 ? fmt(balanceDue) : "Paid in Full"}</td>
      </tr>
    </table>

    <p style="${bodyStyle}">If you have any questions about this invoice, please don't hesitate to contact us.</p>
  `;

  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Source+Serif+4:wght@400;600&family=IBM+Plex+Mono:wght@400&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:#f5f0e8;font-family:'Source Serif 4',Georgia,serif;color:#1a1f16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f0e8;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #e0d8cb;border-radius:2px;">
          <!-- Header -->
          <tr>
            <td style="padding:32px 40px 24px;border-bottom:1px solid #e0d8cb;text-align:center;">
              <h1 style="margin:0;font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:600;color:#1a1f16;letter-spacing:0.15em;text-transform:uppercase;">${lodgeName}</h1>
              ${lodgeLocation ? `<p style="margin:6px 0 0;font-size:12px;color:#8b8578;letter-spacing:0.1em;text-transform:uppercase;">${lodgeLocation}</p>` : ""}
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:32px 40px;">${content}</td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #e0d8cb;text-align:center;">
              <p style="margin:0;font-size:12px;color:#8b8578;font-family:'Source Serif 4',Georgia,serif;">
                ${lodgeName}${lodgeLocation ? ` &middot; ${lodgeLocation}` : ""}
              </p>
              ${lodgePhone || lodgeEmail ? `<p style="margin:4px 0 0;font-size:12px;color:#8b8578;">${[lodgePhone, lodgeEmail].filter(Boolean).join(" &middot; ")}</p>` : ""}
              <p style="margin:12px 0 0;font-size:11px;color:#a09888;">
                &copy; ${year} ${lodgeName}. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
