import type { EmailTriggerEvent } from "@/types/database";

export interface DefaultTemplate {
  name: string;
  triggerEvent: EmailTriggerEvent;
  subject: string;
  bodyHtml: string;
}

// ---------------------------------------------------------------------------
// Shared HTML wrapper — Upstream vintage aesthetic
// ---------------------------------------------------------------------------

function emailWrapper(content: string): string {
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
              <h1 style="margin:0;font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:600;color:#1a1f16;letter-spacing:0.15em;text-transform:uppercase;">{{lodge_name}}</h1>
              <p style="margin:6px 0 0;font-size:12px;color:#8b8578;letter-spacing:0.1em;text-transform:uppercase;">{{lodge_location}}</p>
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
                {{lodge_name}} &middot; {{lodge_location}}
              </p>
              <p style="margin:4px 0 0;font-size:12px;color:#8b8578;">
                {{lodge_phone}} &middot; {{lodge_email}}
              </p>
              <p style="margin:12px 0 0;font-size:11px;color:#a09888;">
                &copy; {{current_year}} {{lodge_name}}. All rights reserved.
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

// ---------------------------------------------------------------------------
// Shared style snippets
// ---------------------------------------------------------------------------

const headingStyle =
  "font-family:'Playfair Display',Georgia,serif;font-size:20px;font-weight:600;color:#1a1f16;margin:0 0 16px;";
const bodyStyle =
  "font-size:15px;line-height:1.7;color:#2c3527;margin:0 0 16px;";
const labelStyle =
  "font-size:11px;color:#8b8578;text-transform:uppercase;letter-spacing:0.08em;padding:6px 16px;font-family:'Source Serif 4',Georgia,serif;";
const valueStyle =
  "font-size:14px;color:#1a1f16;padding:6px 16px;font-family:'IBM Plex Mono',monospace;";
const ctaStyle =
  "display:inline-block;padding:12px 32px;background-color:#c4a265;color:#1a1f16;text-decoration:none;font-family:'Source Serif 4',Georgia,serif;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;border-radius:2px;border:1px solid #b89555;";
const dividerStyle =
  "border:none;border-top:1px solid #e0d8cb;margin:24px 0;";

// ---------------------------------------------------------------------------
// 7 Default Templates
// ---------------------------------------------------------------------------

export const DEFAULT_TEMPLATES: DefaultTemplate[] = [
  // 1. Booking Confirmation
  {
    name: "Booking Confirmation",
    triggerEvent: "booking_confirmed",
    subject: "Booking Confirmed \u2014 {{lodge_name}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Your Trip is Confirmed</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">We are delighted to confirm your upcoming stay at {{lodge_name}}. Below are your trip details.</p>

              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Check-in</td>
                  <td style="${valueStyle}">{{check_in}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Check-out</td>
                  <td style="${valueStyle}">{{check_out}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Nights</td>
                  <td style="${valueStyle}">{{nights}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Room</td>
                  <td style="${valueStyle}">{{room_name}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Party Size</td>
                  <td style="${valueStyle}">{{party_size}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Package</td>
                  <td style="${valueStyle}">{{package_name}}</td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Total</td>
                  <td style="${valueStyle}">{{total_amount}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Deposit Received</td>
                  <td style="${valueStyle}">{{deposit_amount}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Balance Due</td>
                  <td style="${valueStyle} font-weight:600;">{{balance_due}}</td>
                </tr>
              </table>

              <p style="${bodyStyle}">We look forward to welcoming you to the water. If you have any questions, don't hesitate to reach out.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="{{portal_url}}" style="${ctaStyle}">View Your Trip Portal</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Tight lines,<br/>{{lodge_name}}
              </p>
    `),
  },

  // 2. Balance Due Reminder
  {
    name: "Balance Due Reminder",
    triggerEvent: "balance_due_reminder",
    subject: "Balance Due \u2014 {{balance_due}} Remaining",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Balance Reminder</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">Your trip to {{lodge_name}} is approaching, and we wanted to remind you that a balance of <strong>{{balance_due}}</strong> remains on your booking.</p>

              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Check-in</td>
                  <td style="${valueStyle}">{{check_in}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Total</td>
                  <td style="${valueStyle}">{{total_amount}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Balance Due</td>
                  <td style="${valueStyle} font-weight:600;color:#8b3a3a;">{{balance_due}}</td>
                </tr>
              </table>

              <p style="${bodyStyle}">You can make a payment securely through your trip portal.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="{{payment_link}}" style="${ctaStyle}">Make a Payment</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Questions? Reach us at {{lodge_phone}} or {{lodge_email}}.
              </p>
    `),
  },

  // 3. Pre-Trip Welcome Packet
  {
    name: "Pre-Trip Welcome Packet",
    triggerEvent: "pre_trip_welcome",
    subject: "Your Trip is Approaching \u2014 {{lodge_name}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Welcome to {{lodge_name}}</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">Your trip is just around the corner. We're preparing the lodge and the water for your arrival on <strong>{{check_in}}</strong>. Here's everything you need to know.</p>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">What to Bring</h3>
              <ul style="font-size:14px;line-height:1.8;color:#2c3527;padding-left:20px;margin:0 0 24px;">
                <li>Valid fishing license (required by state law)</li>
                <li>Layered clothing \u2014 mornings on the river run cool</li>
                <li>Sunscreen, sunglasses, and a hat with a brim</li>
                <li>Rain jacket (weather changes fast in the mountains)</li>
                <li>Personal medications</li>
                <li>Camera for trophy shots</li>
              </ul>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">Your Stay</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Room</td>
                  <td style="${valueStyle}">{{room_name}}</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Dates</td>
                  <td style="${valueStyle}">{{check_in}} \u2013 {{check_out}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Guide</td>
                  <td style="${valueStyle}">{{guide_name}}</td>
                </tr>
              </table>

              <p style="${bodyStyle}">Check-in time is 3:00 PM. If you're arriving early, feel free to explore the grounds \u2014 we'll get your gear sorted and room ready.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="{{portal_url}}" style="${ctaStyle}">View Trip Details</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                See you on the water,<br/>{{lodge_name}}
              </p>
    `),
  },

  // 4. Pre-Registration Request
  {
    name: "Pre-Registration Request",
    triggerEvent: "pre_registration_request",
    subject: "Complete Your Pre-Registration \u2014 {{lodge_name}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Pre-Registration</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">To help us prepare the best possible experience for your visit to {{lodge_name}}, we'd love for you to complete a few items before you arrive.</p>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">Please Complete</h3>
              <ul style="font-size:14px;line-height:1.8;color:#2c3527;padding-left:20px;margin:0 0 24px;">
                <li>Dietary preferences &amp; allergies (so our kitchen can plan your meals)</li>
                <li>Fishing experience &amp; gear needs</li>
                <li>Emergency contact information</li>
                <li>Liability waiver (e-signature)</li>
                <li>Upload your fishing license</li>
              </ul>

              <p style="${bodyStyle}">Everything can be completed in just a few minutes through your personal trip portal.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="{{portal_url}}" style="${ctaStyle}">Complete Pre-Registration</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Thank you,<br/>{{lodge_name}}
              </p>
    `),
  },

  // 5. Arrival Reminder
  {
    name: "Arrival Reminder",
    triggerEvent: "arrival_reminder",
    subject: "See You Soon! \u2014 {{check_in}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Almost Time</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">Your trip to {{lodge_name}} is just days away. We're getting everything ready for your arrival on <strong>{{check_in}}</strong>.</p>

              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e0d8cb;border-radius:2px;margin:0 0 24px;">
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Check-in</td>
                  <td style="${valueStyle}">{{check_in}} at 3:00 PM</td>
                </tr>
                <tr>
                  <td style="${labelStyle}">Room</td>
                  <td style="${valueStyle}">{{room_name}}</td>
                </tr>
                <tr style="background-color:#faf7f2;">
                  <td style="${labelStyle}">Guide</td>
                  <td style="${valueStyle}">{{guide_name}}</td>
                </tr>
              </table>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">Getting Here</h3>
              <p style="${bodyStyle}">{{lodge_name}} is located in {{lodge_location}}. If you need directions or have questions about travel arrangements, give us a call at {{lodge_phone}}.</p>

              <p style="${bodyStyle}">The river is fishing well. We can't wait to get you out there.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="{{portal_url}}" style="${ctaStyle}">View Trip Details</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Tight lines,<br/>{{lodge_name}}
              </p>
    `),
  },

  // 6. Post-Trip Thank You
  {
    name: "Post-Trip Thank You",
    triggerEvent: "post_trip_thankyou",
    subject: "Thank You \u2014 {{lodge_name}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">Thank You</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">It was a pleasure having you at {{lodge_name}}. We hope the water treated you well and the memories from your stay will last a lifetime.</p>

              <p style="${bodyStyle}">If you had a great experience, we'd love for you to share it. A review or referral means the world to a small lodge like ours.</p>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">Come Back Soon</h3>
              <p style="${bodyStyle}">We're already looking ahead to next season. If you'd like to secure your preferred dates, don't wait \u2014 our best weeks book early.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="mailto:{{lodge_email}}?subject=Rebook%20Request" style="${ctaStyle}">Rebook for Next Season</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Until next time,<br/>{{lodge_name}}
              </p>
    `),
  },

  // 7. Off-Season Follow-Up
  {
    name: "Off-Season Follow-Up",
    triggerEvent: "off_season_followup",
    subject: "Plan Your Next Adventure \u2014 {{lodge_name}}",
    bodyHtml: emailWrapper(`
              <h2 style="${headingStyle}">The River is Calling</h2>
              <p style="${bodyStyle}">Dear {{guest_name}},</p>
              <p style="${bodyStyle}">We've been thinking about the great times on the water and wanted to reach out. Next season at {{lodge_name}} is shaping up to be exceptional, and we'd love to have you back.</p>

              <p style="${bodyStyle}">Our most popular weeks fill quickly \u2014 returning guests like you get first choice of dates before we open availability to the public.</p>

              <h3 style="font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#1a1f16;margin:24px 0 12px;border-bottom:1px solid #e0d8cb;padding-bottom:8px;">Why Come Back?</h3>
              <ul style="font-size:14px;line-height:1.8;color:#2c3527;padding-left:20px;margin:0 0 24px;">
                <li>Priority booking for returning guests</li>
                <li>Request your favorite guide and room</li>
                <li>New waters and experiences to explore</li>
              </ul>

              <p style="${bodyStyle}">Drop us a line to start planning. We'll take care of the rest.</p>

              <div style="text-align:center;margin:32px 0 16px;">
                <a href="mailto:{{lodge_email}}?subject=Next%20Season%20Inquiry" style="${ctaStyle}">Plan Your Trip</a>
              </div>

              <hr style="${dividerStyle}" />
              <p style="font-size:13px;color:#8b8578;margin:0;">
                Tight lines,<br/>{{lodge_name}}
              </p>
    `),
  },
];
