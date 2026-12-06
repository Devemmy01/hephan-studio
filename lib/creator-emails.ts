import { CREATOR_APPROVAL_MESSAGE } from "@/lib/creator";
import { hephanEmailLayout, sendHephanEmail } from "@/lib/resend";

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://hephanstudio.com").replace(/\/+$/, "");

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function send({
  to,
  subject,
  title,
  intro,
  body,
  ctaLabel,
  ctaPath,
}: {
  to: string;
  subject: string;
  title: string;
  intro: string;
  body?: string;
  ctaLabel: string;
  ctaPath: string;
}) {
  try {
    await sendHephanEmail({
      to,
      subject,
      html: hephanEmailLayout({
        title,
        intro,
        body: body ?? "",
        ctaLabel,
        ctaHref: `${siteUrl()}${ctaPath}`,
      }),
      text: `${intro}\n\n${body?.replace(/<[^>]+>/g, "") ?? ""}`.trim(),
    });
  } catch (error) {
    // Email is a courtesy; the decision itself is already saved.
    console.error("[creator email]", subject, error);
  }
}

export function sendCreatorApplicationReceived(to: string) {
  return send({
    to,
    subject: "Your Hephan creator application is in",
    title: "Thank you for your payment",
    intro: CREATOR_APPROVAL_MESSAGE,
    body: "<p>We review every creator within 24 hours. You will get an email as soon as your account is approved.</p>",
    ctaLabel: "Open Creator Studio",
    ctaPath: "/academy/studio",
  });
}

export function sendCreatorApproved(to: string) {
  return send({
    to,
    subject: "You're approved to teach on Hephan",
    title: "Your creator account is approved",
    intro: "You can now create courses and upload your lessons in Creator Studio.",
    body: "<p>When a course is ready, submit it for review. We check every course before it goes live on the marketplace.</p>",
    ctaLabel: "Start your first course",
    ctaPath: "/academy/studio",
  });
}

export function sendCreatorRejected(to: string, reason: string) {
  return send({
    to,
    subject: "About your Hephan creator application",
    title: "We couldn't approve your application",
    intro: "Thank you for applying to teach on Hephan. We weren't able to approve your creator account this time.",
    body: `<p><strong>Reason:</strong> ${escapeHtml(reason)}</p><p>Your listing fee will be refunded to your original payment method. You're welcome to apply again once the issue above is resolved.</p>`,
    ctaLabel: "Open Creator Studio",
    ctaPath: "/academy/studio",
  });
}

export function sendCourseDecision(
  to: string,
  courseTitle: string,
  decision: "published" | "rejected",
  reason?: string,
) {
  const title = escapeHtml(courseTitle);
  return decision === "published"
    ? send({
        to,
        subject: `“${courseTitle}” is live on the Hephan marketplace`,
        title: "Your course is live",
        intro: `“${title}” passed review and is now on the marketplace.`,
        ctaLabel: "View your courses",
        ctaPath: "/academy/studio",
      })
    : send({
        to,
        subject: `“${courseTitle}” needs changes before it can go live`,
        title: "Your course needs changes",
        intro: `“${title}” wasn't approved for the marketplace yet.`,
        body: `<p><strong>What to fix:</strong> ${escapeHtml(reason ?? "See Creator Studio for details.")}</p><p>Make the changes and submit it again.</p>`,
        ctaLabel: "Edit your course",
        ctaPath: "/academy/studio",
      });
}

/** Tells the admin a creator application is waiting. */
export async function notifyAdminOfApplication(applicantEmail: string) {
  const adminEmail = process.env.HEPHAN_ADMIN_EMAIL ?? process.env.LUMYN_ADMIN_EMAIL;
  if (!adminEmail) return;
  await send({
    to: adminEmail,
    subject: "New creator application to review",
    title: "A creator is waiting for approval",
    intro: `${escapeHtml(applicantEmail)} paid the listing fee and applied to teach on Hephan. They were told to expect approval within 24 hours.`,
    ctaLabel: "Review applications",
    ctaPath: "/admin/creators",
  });
}
