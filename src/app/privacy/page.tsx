import { Card } from "@/components/ui/card"
import { PrintButton } from "@/components/print-button"

export default function PrivacyPage() {
  const lastUpdated = "April 16, 2025" // Update this as needed

  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold">Privacy Policy</h1>
          <p className="mt-2 text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-8 md:grid-cols-[250px_1fr]">
        {/* Table of Contents - Desktop */}
        <Card className="hidden self-start space-y-4 p-6 md:block">
          <h2 className="font-semibold">On this page</h2>
          <nav className="flex flex-col space-y-2">
            <a href="#introduction" className="text-sm text-muted-foreground hover:text-primary">1. Introduction</a>
            <a href="#what-information" className="text-sm text-muted-foreground hover:text-primary">2. What Information We Collect</a>
            <a href="#how-we-use" className="text-sm text-muted-foreground hover:text-primary">3. How We Use Your Information</a>
            <a href="#legal-basis" className="text-sm text-muted-foreground hover:text-primary">4. Legal Basis for Processing</a>
            <a href="#sharing" className="text-sm text-muted-foreground hover:text-primary">5. Sharing Your Information</a>
            <a href="#storage-security" className="text-sm text-muted-foreground hover:text-primary">6. Data Storage & Security</a>
            <a href="#rights" className="text-sm text-muted-foreground hover:text-primary">7. Your Rights Under UK GDPR</a>
            <a href="#retention" className="text-sm text-muted-foreground hover:text-primary">8. Data Retention</a>
            <a href="#children" className="text-sm text-muted-foreground hover:text-primary">9. Children&apos;s Privacy</a>
            <a href="#changes" className="text-sm text-muted-foreground hover:text-primary">10. Changes to This Policy</a>
            <a href="#contact" className="text-sm text-muted-foreground hover:text-primary">11. Contact Us</a>
          </nav>
        </Card>

        {/* Main Content */}
        <div className="prose prose-slate max-w-none dark:prose-invert">
          <section id="introduction" className="mb-8">
            <h2 className="text-2xl font-bold">1. Introduction</h2>
            <p>
              This Privacy Policy outlines how <strong>Minimis</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) collects, uses, stores, and protects personal information when you use our website and platform.
            </p>
            <p>
              By accessing and using Minimis, you agree to the terms of this policy. If you do not agree with this policy, please <strong>do not use the platform</strong>.
            </p>
          </section>

          <section id="what-information" className="mb-8">
            <h2 className="text-2xl font-bold">2. What Information We Collect</h2>
            <p>We may collect and process the following personal information:</p>
            <ul className="list-disc pl-6">
              <li><strong>Account Information:</strong> Username and email address when you register for a Minimis account.</li>
              <li><strong>Content Contributions:</strong> Any AI models, projects, tutorials, or comments you submit.</li>
              <li><strong>Usage Data:</strong> Information about how you use the platform, including pages visited, time spent on the site, and interactions with features.</li>
              <li><strong>Device Information:</strong> IP address, browser type, operating system, and other technical identifiers.</li>
              <li><strong>Cookies and Tracking Technologies:</strong> We use cookies to enhance user experience and analyze platform usage. You can manage cookie preferences through your browser settings.</li>
            </ul>
          </section>

          <section id="how-we-use" className="mb-8">
            <h2 className="text-2xl font-bold">3. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul className="list-disc pl-6">
              <li>Provide and maintain the Minimis platform.</li>
              <li>Personalize user experience and content.</li>
              <li>Enable contributions (e.g. uploading projects or models).</li>
              <li>Communicate with you about platform updates or support.</li>
              <li>Ensure security and prevent abuse.</li>
              <li>Improve the design, functionality, and performance of the platform.</li>
            </ul>
            <p>We do <strong>not sell or share your personal information</strong> with third parties for commercial purposes.</p>
          </section>

          <section id="legal-basis" className="mb-8">
            <h2 className="text-2xl font-bold">4. Legal Basis for Processing</h2>
            <p>We process your personal data under the following legal bases:</p>
            <ul className="list-disc pl-6">
              <li><strong>Consent</strong>: For optional features such as newsletters or promotional updates.</li>
              <li><strong>Contractual necessity</strong>: To provide access to features when you register an account.</li>
              <li><strong>Legitimate interest</strong>: To ensure security, monitor usage, and improve the platform.</li>
              <li><strong>Legal obligations</strong>: To comply with applicable UK data protection regulations.</li>
            </ul>
          </section>

          <section id="sharing" className="mb-8">
            <h2 className="text-2xl font-bold">5. Sharing Your Information</h2>
            <p>We may share your information only in the following cases:</p>
            <ul className="list-disc pl-6">
              <li>With <strong>service providers</strong> who help us deliver the platform (e.g. hosting, analytics), under strict data protection agreements.</li>
              <li>When required to <strong>comply with legal obligations</strong> or law enforcement requests.</li>
              <li>With your <strong>explicit consent</strong> for specific purposes (e.g. showcasing your content or linking your profile to public contributions).</li>
            </ul>
          </section>

          <section id="storage-security" className="mb-8">
            <h2 className="text-2xl font-bold">6. Data Storage & Security</h2>
            <p>
              Your data is stored on secure servers. We implement appropriate <strong>technical and organisational measures</strong> to protect your information from unauthorised access, loss, or misuse.
            </p>
            <p>
              However, no system is completely secure. You are responsible for maintaining the confidentiality of your password and account details.
            </p>
          </section>

          <section id="rights" className="mb-8">
            <h2 className="text-2xl font-bold">7. Your Rights Under UK GDPR</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6">
              <li>Access the personal data we hold about you.</li>
              <li>Request correction or deletion of your personal data.</li>
              <li>Object to processing or request data portability in certain cases.</li>
              <li>Withdraw consent where applicable.</li>
            </ul>
            <p>
              To exercise these rights, please contact us at <strong>[insert contact email]</strong>.
            </p>
          </section>

          <section id="retention" className="mb-8">
            <h2 className="text-2xl font-bold">8. Data Retention</h2>
            <p>We retain your personal data only as long as necessary:</p>
            <ul className="list-disc pl-6">
              <li>To fulfil the purposes outlined in this policy.</li>
              <li>To comply with legal and regulatory obligations.</li>
              <li>To resolve disputes and enforce our agreements.</li>
            </ul>
            <p>You can request deletion of your account and associated data at any time.</p>
          </section>

          <section id="children" className="mb-8">
            <h2 className="text-2xl font-bold">9. Children&apos;s Privacy</h2>
            <p>
              Minimis is intended for use under the <strong>supervision of educators</strong>. We do not knowingly collect personal data from users under 13 without appropriate consent.
            </p>
            <p>
              If you believe a child has provided personal information without consent, please contact us immediately.
            </p>
          </section>

          <section id="changes" className="mb-8">
            <h2 className="text-2xl font-bold">10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy to reflect changes in our practices, technologies, or legal obligations. We will notify users of material updates via the platform or email where appropriate.
            </p>
          </section>

          <section id="contact" className="mb-8">
            <h2 className="text-2xl font-bold">11. Contact Us</h2>
            <p>For any questions, concerns, or data requests related to this Privacy Policy, please contact:</p>
            <p>
              <strong>Minimis Support</strong><br />
              Email: <strong>[insert contact email]</strong>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
