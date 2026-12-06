import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import InteriorHero from "@/components/InteriorHero";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact Our Software Studio",
  description:
    "Contact Hephan about a website, web app, mobile app, MVP, partnership or investment, Hephan Academy, or general support.",
  path: "/contact",
  keywords: ["contact software development studio", "hire software development team", "Hephan contact"],
});

const jsonLd = buildWebPageJsonLd({
  path: "/contact",
  name: "Contact Hephan",
  description:
    "Contact Hephan about product work, partnerships, Hephan Academy, MindFuel, or general support.",
  pageType: "ContactPage",
  keywords: ["contact Hephan", "Hephan product studio", "Hephan support"],
});

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <InteriorHero
        eyebrow="Contact"
        title="Tell us what"
        accent="you're building."
        description="A new product, a rebuild, or a partnership. Send a short note and we will reply with a clear next step."
      />

      <ContactForm />
    </>
  );
}
