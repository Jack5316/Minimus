import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card } from "@/components/ui/card"
import { PrintButton } from "@/components/print-button"

export default function TermsPage() {
  const lastUpdated = "February 25, 2025" // Update this as needed

  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold">Terms and Conditions</h1>
          <p className="mt-2 text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-8 md:grid-cols-[250px_1fr]">
        {/* Table of Contents - Desktop */}
        <Card className="hidden space-y-4 p-6 md:block">
          <h2 className="font-semibold">On this page</h2>
          <nav className="flex flex-col space-y-2">
            <a href="#welcome" className="text-sm text-muted-foreground hover:text-primary">Welcome to Minimis</a>
            <a href="#ip" className="text-sm text-muted-foreground hover:text-primary">1. Intellectual Property</a>
            <a href="#conduct" className="text-sm text-muted-foreground hover:text-primary">2. User Conduct</a>
            <a href="#models" className="text-sm text-muted-foreground hover:text-primary">3. Use of AI Models</a>
            <a href="#liability" className="text-sm text-muted-foreground hover:text-primary">4. Limitation of Liability</a>
            <a href="#community" className="text-sm text-muted-foreground hover:text-primary">5. Contributions & Guidelines</a>
            <a href="#third-party" className="text-sm text-muted-foreground hover:text-primary">6. Third-Party Websites</a>
            <a href="#law" className="text-sm text-muted-foreground hover:text-primary">7. Governing Law</a>
          </nav>
        </Card>

        {/* Main Content */}
        <div className="prose prose-slate max-w-none dark:prose-invert">
          <section id="welcome" className="mb-8">
            <h2 className="text-2xl font-bold">Welcome to Minimis</h2>
            <p>
              By accessing and using the Minimis platform, you agree to comply with and be bound
              by the following Terms and Conditions. If you do not agree with any part of these
              terms, please do not use our website.
            </p>
          </section>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="ip" id="ip">
              <AccordionTrigger className="text-xl font-semibold">
                1. Intellectual Property
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <ul className="list-disc pl-6">
                  <li>All content on this website, including text, graphics, logos, images, software,
                      and AI models, is the property of Minimis or its respective contributors and
                      is protected by intellectual property laws.</li>
                  <li>You may not reproduce, distribute, modify, or republish any content from this
                      platform without prior written consent, except where explicitly permitted under
                      open-source or educational licenses.</li>
                  <li>AI models contributed by third parties remain the property of their respective
                      authors, subject to their licensing terms.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="conduct" id="conduct">
              <AccordionTrigger className="text-xl font-semibold">
                2. User Conduct
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <p>By using Minimis, you agree:</p>
                <ul className="list-disc pl-6">
                  <li>To use the platform for educational and lawful purposes only.</li>
                  <li>Not to upload, share, or distribute any content that is offensive, illegal, harmful, or violates intellectual property rights.</li>
                  <li>To ensure that any content you contribute (e.g., AI-generated projects, tutorials, or models) complies with ethical and responsible AI practices.</li>
                  <li>Not to attempt to modify, disrupt, or gain unauthorized access to Minimis systems, databases, or user accounts.</li>
                  <li>To be responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</li>
                </ul>
                <p>Failure to comply with these guidelines may result in account suspension or termination.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="models" id="models">
              <AccordionTrigger className="text-xl font-semibold">
                3. Use of AI Models
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <ul className="list-disc pl-6">
                  <li>Minimis provides access to precompiled and pretrained AI models for educational purposes only.</li>
                  <li>Users are responsible for how they use and apply AI models, including ensuring compliance with ethical AI principles and data privacy laws.</li>
                  <li>Some models may have hardware or software requirements, and Minimis does not guarantee that all models will function on all devices.</li>
                  <li>AI-generated outputs are not moderated in real-time; users must ensure appropriate and responsible use of AI-generated content.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="liability" id="liability">
              <AccordionTrigger className="text-xl font-semibold">
                4. Limitation of Liability
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <ul className="list-disc pl-6">
                  <li>Minimis is provided "as is" without any warranties, express or implied.</li>
                  <li>We do not guarantee that the platform will be error-free, uninterrupted, or free from security vulnerabilities.</li>
                  <li>Minimis is not responsible for any inaccuracies, errors, or unintended AI-generated outputs.</li>
                  <li>Minimis shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or inability to use this website.</li>
                  <li>You acknowledge that AI-generated content may be unpredictable and that you are responsible for reviewing and verifying any outputs before use.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="community" id="community">
              <AccordionTrigger className="text-xl font-semibold">
                5. Contributions & Community Guidelines
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <ul className="list-disc pl-6">
                  <li>Users may contribute AI models, tutorials, and AI-generated projects to Minimis.</li>
                  <li>All contributions must adhere to responsible AI usage and not contain harmful, misleading, or unethical content.</li>
                  <li>Minimis reserves the right to remove any content that does not align with our educational goals or violates these Terms and Conditions.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="third-party" id="third-party">
              <AccordionTrigger className="text-xl font-semibold">
                6. Third-Party Websites
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <ul className="list-disc pl-6">
                  <li>Minimis may contain links to third-party websites, AI repositories, or educational resources.</li>
                  <li>We do not endorse, control, or take responsibility for the content, security, or policies of third-party websites.</li>
                  <li>Your use of third-party services is at your own risk and subject to their respective terms and conditions.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="law" id="law">
              <AccordionTrigger className="text-xl font-semibold">
                7. Governing Law
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <p>
                  These Terms and Conditions are governed by and construed in accordance with the laws of the United Kingdom (England).
                  Any disputes arising from these terms will be subject to the exclusive jurisdiction of the courts in the United Kingdom (England).
                </p>
                <p>
                  By using Minimis, you acknowledge that you have read and understood these Terms and Conditions and agree to be bound by them.
                </p>
                <p>
                  If you have any questions or concerns, please contact us at [insert contact email].
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  )
}
