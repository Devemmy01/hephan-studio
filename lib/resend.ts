type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

const RESEND_API_URL = "https://api.resend.com/emails";
const fromEmail = process.env.RESEND_FROM_EMAIL ?? "Hephan <hello@hephanstudio.com>";

export async function sendHephanEmail({
  to,
  subject,
  html,
  text,
  replyTo,
}: SendEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return { skipped: true, reason: "RESEND_API_KEY is not configured" };
  }

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to,
      subject,
      html,
      text,
      reply_to: replyTo,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend request failed: ${response.status} ${body}`);
  }

  return response.json();
}

export function hephanEmailLayout({
  title,
  intro,
  body,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  intro: string;
  body: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const cta =
    ctaLabel && ctaHref
      ? `<a href="${ctaHref}" style="display:inline-block;margin-top:28px;border-radius:999px;background:#FF4B1F;color:#100F0E;padding:14px 22px;text-decoration:none;font-weight:600;">${ctaLabel}</a>`
      : "";

  return `
    <style>
      @media only screen and (max-width: 600px) {
        .hephan-email-shell { padding: 0px !important; }
        .hephan-email-card { padding: 20px !important; border-radius: 18px !important; }
        .hephan-email-title { font-size: 28px !important; }
      }
    </style>
    <div class="hephan-email-shell" style="margin:0;padding:4px;font-family:'Instrument Sans',Arial,sans-serif;color:#F2EDE5;">
      <div class="hephan-email-card" style="max-width:640px;margin:0 auto;border:1px solid #26231F;border-radius:24px;background:#100F0E;padding:28px;">
        <p style="margin:0 0 28px;color:#8B8F96;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:12px;font-weight:500;letter-spacing:0.08em;text-transform:uppercase;"><span style="color:#FF4B1F;">&#9679;</span>&nbsp; Hephan</p>
        <h1 class="hephan-email-title" style="margin:0 0 18px;font-family:Sora,Arial,sans-serif;font-size:34px;line-height:1.1;letter-spacing:-0.03em;font-weight:600;color:#F2EDE5;">${title}</h1>
        <p style="margin:0 0 22px;color:#F2EDE5;font-size:17px;line-height:1.6;">${intro}</p>
        <div style="color:#B9B4AB;font-size:15px;line-height:1.7;">${body}</div>
        ${cta}
        <p style="margin:34px 0 0;color:#8B8F96;font-size:12px;line-height:1.6;">Hephan. Ideas become products.</p>
      </div>
    </div>
  `;
}
