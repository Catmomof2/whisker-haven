import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — Whisker Haven" },
      { name: "description", content: "How Whisker Haven collects adoption applicant information, how rescues use it, who can access it, and how to ask privacy questions." },
      { property: "og:title", content: "Privacy — Whisker Haven" },
      { property: "og:description", content: "Understand adoption applications, rescue access, service providers, and visitor analytics." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://purrposeful-shelter-hub.lovable.app/privacy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://purrposeful-shelter-hub.lovable.app/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const textLink = "font-semibold text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold"><Heart aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />Whisker Haven</Link>
          <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft aria-hidden="true" />Home</Link></Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-12 pt-8 sm:px-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Privacy</h1>
        <p className="mt-3 text-lg leading-relaxed">Your application helps a rescue find the right home for a cat.</p>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: December 13, 2026 · Published by the Whisker Haven app owner</p>
        <p className="mt-5 leading-relaxed">This notice explains how this app handles adoption applications and visits to this site. Each participating rescue manages the applications submitted to its own adoption page. Contact that rescue about its decisions and any additional privacy practices.</p>

        <div className="mt-8 space-y-8 text-sm leading-7 sm:text-base">
          <section aria-labelledby="collected">
            <h2 id="collected" className="font-display text-xl font-semibold">1. What you share</h2>
            <p className="mt-3">When you apply, we collect your name and email address, plus any phone number, home type, information about other pets, and message you choose to provide. Your name and email are required; the other fields are optional.</p>
            <p className="mt-3">The application also records the cat you applied for, the receiving rescue, when you applied, and the rescue’s review status. Staff can also enter application details on an applicant’s behalf.</p>
            <p className="mt-3">Please leave out payment details, identity documents, and sensitive personal information that is not needed for your adoption inquiry.</p>
          </section>

          <section aria-labelledby="used">
            <h2 id="used" className="font-display text-xl font-semibold">2. How the rescue uses it</h2>
            <p className="mt-3">The receiving rescue uses your details to review your application, consider the cat’s needs and your home, contact you about next steps, and track the adoption decision. Submitting an application does not create a staff account or guarantee an adoption.</p>
          </section>

          <section aria-labelledby="access">
            <h2 id="access" className="font-display text-xl font-semibold">3. Who can access your application</h2>
            <p className="mt-3">Application records are kept in the receiving rescue’s private workspace. Its signed-in owner and staff can review them. Public adoption pages show cat and rescue information, not applicant records; other rescues do not have access to your application through their own workspaces.</p>
            <p className="mt-3">Staff access requires sign-in and membership in the rescue. These access restrictions help protect applicant information, but no online service can promise that information will always be secure.</p>
          </section>

          <section aria-labelledby="services">
            <h2 id="services" className="font-display text-xl font-semibold">4. Services involved</h2>
            <p className="mt-3">Lovable Cloud provides the app’s hosting, application storage, and rescue-team sign-in. Application information is sent to and stored by that service so the rescue can review it.</p>
            <p className="mt-3">When a rescue has configured application email alerts, the app attempts to send your name, email address, message, and the cat’s name to its chosen staff email address through Resend, via Lovable’s email connection. Those details are also handled by Resend and the recipient’s email provider. Email delivery is not guaranteed.</p>
            <p className="mt-3">This site loads fonts from Google Fonts. Your browser requests font files from Google, which receives connection information such as your IP address and browser details. See <a href="https://policies.google.com/privacy" className={textLink} target="_blank" rel="noopener noreferrer">Google’s privacy policy</a> and <a href="https://resend.com/legal/privacy-policy" className={textLink} target="_blank" rel="noopener noreferrer">Resend’s privacy policy</a> for their practices.</p>
          </section>

          <section aria-labelledby="choices">
            <h2 id="choices" className="font-display text-xl font-semibold">5. Your questions and choices</h2>
            <p className="mt-3">Contact the rescue you applied to if you want to correct your details, withdraw your application, request a copy or deletion, or ask how long it keeps application records and email copies. Include the email address you used and the cat’s name, but do not send passwords or identity documents unless a safe verification method has been agreed.</p>
            <p className="mt-3">This notice does not set a single retention period for all rescues. Ask the receiving rescue about its retention practices and any records it needs to keep. Available privacy rights and exceptions depend on the rules that apply to you and the rescue.</p>
            <p className="mt-3">Use the contact details on the rescue’s adoption page or any correspondence you received. You can find participating rescues in the <Link to="/rescues" className={textLink}>rescue directory</Link>.</p>
          </section>

          <section aria-labelledby="analytics">
            <h2 id="analytics" className="font-display text-xl font-semibold">6. Visitor analytics</h2>
            <p className="mt-3">Lovable’s visitor analytics records pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. It uses no cookies, stores nothing on your device, does not keep IP addresses, and does not identify visitors.</p>
            <p className="mt-3">We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn’t identify you.</p>
            <p className="mt-3">Detailed analytics data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. <a href="https://lovable.dev/privacy" className={textLink} target="_blank" rel="noopener noreferrer">Lovable’s privacy policy</a> explains how it handles it.</p>
          </section>

          <section aria-labelledby="storage">
            <h2 id="storage" className="font-display text-xl font-semibold">7. Cookies and sign-in storage</h2>
            <p className="mt-3">Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
            <p className="mt-3">Rescue-team sign-in stores session information in your browser to keep you signed in. Account emails and authentication information are handled by Lovable Cloud for account access, confirmation, and password recovery. You do not need to sign in to submit a public adoption application.</p>
          </section>

          <section aria-labelledby="updates">
            <h2 id="updates" className="font-display text-xl font-semibold">8. Changes to this notice</h2>
            <p className="mt-3">We will update this page when the app’s information-handling practices change. The date above shows the latest revision.</p>
          </section>
        </div>
      </main>
      <footer className="border-t border-border px-5 py-6 text-center text-sm text-muted-foreground">
        <Link to="/rescues" className={textLink}>Find your rescue</Link>
      </footer>
    </div>
  );
}