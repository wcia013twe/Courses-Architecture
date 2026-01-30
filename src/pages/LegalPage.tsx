import { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LegalPage() {
  const location = useLocation();

  useEffect(() => {
    // Handle anchor links on page load
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container flex items-center h-16 px-4 md:px-6">
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
          </Link>
          <h1 className="ml-2 sm:ml-4 text-base sm:text-lg font-semibold">Legal</h1>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-border bg-muted/30">
        <div className="container px-4 md:px-6 py-3 flex flex-col sm:flex-row gap-2 sm:gap-4">
          <a href="#terms" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Terms and Conditions
          </a>
          <a href="#privacy" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Privacy Policy
          </a>
        </div>
      </nav>

      {/* Content */}
      <main className="container px-4 md:px-6 lg:px-8 py-6 md:py-8 max-w-4xl mx-auto">
        
        {/* Terms and Conditions Section */}
        <section id="terms" className="mb-12 md:mb-16 scroll-mt-32">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Terms and Conditions</h1>
          <h2 className="text-lg md:text-xl font-semibold text-muted-foreground mb-4 md:mb-6">Bsovereign Group</h2>

          <p className="text-xs md:text-sm text-muted-foreground mb-4 md:mb-6">Governing Law: Illinois, United States</p>

          <div className="prose prose-sm md:prose-base prose-neutral dark:prose-invert max-w-none space-y-4 md:space-y-6">
            <p>
              These Terms and Conditions ("Terms") govern your access to and participation in any digital course, program, training, community, application, or service offered by Bsovereign Group ("Issuer," "we," "us," or "our"), including but not limited to Transitional Housing Maximized (THM). By purchasing, enrolling in, or accessing any program, product, platform, or community operated by Bsovereign Group ("Company," "we," "us," or "our"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not purchase or access the Services.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Issuer Information</h3>
            <p>Bsovereign Group</p>
            <p>Address: 1825 Tahoe Court, Champaign, Illinois 61822, USA</p>
            <p>Email: info@bsovereigngroup.com</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Definitions | Nature Of Service</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>"Program" refers to all offerings provided by Bsovereign Group, including free and paid education, live trainings, replays, challenges, communities (including Skool and Teams), applications, masterclasses, and related resources.</li>
              <li>"Participant," "Customer," or "You" refers to any individual or entity accessing or purchasing a Program.</li>
              <li>Bsovereign Group provides digital education and training programs, including recorded educational content, live instruction, challenges, community access, tools, and related learning materials. Services are educational and informational only.</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Eligibility</h3>
            <p>
              You must be at least 18 years of age to access any paid Program. By participating, you confirm that you meet this requirement and are entering into a legally binding agreement.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">No Guarantees; Individual Responsibility</h3>
            <p>
              Results depend on individual effort, execution, circumstances, and decisions. Participation does not guarantee any specific outcome.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Testimonials and Statements</h3>
            <p>Testimonials do not guarantee results.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Access &amp; Digital Delivery</h3>
            <p>
              Access to digital materials is provided as described at the time of enrollment or purchase. Delivery of digital access constitutes delivery under applicable digital goods laws. Access is granted after successful payment. Delivery is complete when access credentials are issued.
            </p>
            <p>Access is non-transferable. Credential sharing is prohibited without written approval.</p>
            <p>
              Some content is delivered live, and some content is provided on-demand. Access may be time-limited or lifetime depending on the tier selected.
            </p>
            <p>
              Bsovereign Group reserves the right to modify delivery methods, schedules, platforms, or access points when necessary to maintain program integrity or participant experience.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Community Conduct &amp; Participation</h3>
            <p>Users may not share credentials or misuse content.</p>
            <p>All Programs operate as professional learning environments. You agree to conduct yourself respectfully and responsibly.</p>
            <p>Prohibited behavior includes, but is not limited to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Disrupting live sessions or communities</li>
              <li>Unauthorized promotion, solicitation, or advertising</li>
              <li>Harassment, defamatory statements, or misrepresentation</li>
              <li>Sharing, selling, or transferring access credentials</li>
            </ul>
            <p>Violation of these standards may result in immediate removal without refund.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Intellectual Property</h3>
            <p>Users may not share credentials or misuse content.</p>
            <p>
              All Program content is protected by copyright and intellectual property laws. All content is owned exclusively by Bsovereign Group. Limited personal-use license granted.
            </p>
            <p>
              You may not copy, record, reproduce, distribute, resell, or otherwise exploit Program materials without prior written consent. Recording live sessions is prohibited unless explicitly authorized.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Refund Policy &amp; Cooling-Off Rights</h3>
            <h4 className="font-semibold mt-4 mb-2">No Refund Policy; Disputes</h4>
            <p>All sales are final once access is granted. No refunds. Unauthorized chargebacks may result in termination.</p>
            <p>
              Non-EU/UK Participants: A 3-day cooling-off period applies if you have not accessed more than one module or live session. Refund requests must be submitted in writing within this period.
            </p>
            <p>After access has been granted, no refunds are provided for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Dissatisfaction</li>
              <li>Scheduling conflicts</li>
              <li>Non-completion</li>
              <li>Change of circumstances</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Limitation of Liability</h3>
            <p>Liability is limited to the amount paid.</p>
            <p>Access may be terminated for violations or non-payment.</p>
            <p>
              To the fullest extent permitted by law, Bsovereign Group is not liable for indirect, incidental, or consequential damages.
            </p>
            <p>Total liability is limited to the amount paid for the Program or $5,000, whichever is less.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Payment Terms &amp; Buy Now, Pay Later (BNPL)</h3>
            <p>Payments are processed through Stripe or authorized processors. BNPL repayment terms are between the user and the provider.</p>
            <p>All fees are due at purchase or according to the selected payment plan.</p>
            <p>
              If you use Buy Now, Pay Later or installment options, repayment terms are governed by the third-party provider. Failure to complete payments may result in revoked access.
            </p>
            <p>Initiating chargebacks without first contacting us may result in permanent removal from Programs.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Satisfaction Guarantee</h3>
            <p>You may be eligible for a refund if you:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Must complete 100% of the course and bonus trainings.</li>
              <li>Must prove no return on investment using verifiable business records.</li>
            </ul>
            <p>Requests must be submitted within 30 days of finishing the training materials.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Disclaimers</h3>
            <p>Changes to Terms: Terms may be updated at any time.</p>
            <p>
              All content is provided for educational purposes only and does not constitute legal, financial, or professional advice.
            </p>
            <p>
              We do not guarantee outcomes. Results depend on individual effort, decisions, and external factors. Testimonials reflect individual experiences and do not guarantee similar results.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Media &amp; Recording Consent</h3>
            <p>By participating in Programs, you consent to being recorded or photographed during live sessions.</p>
            <p>
              Bsovereign Group may use recordings or likenesses for educational or marketing purposes without additional compensation. You release all related claims.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Promotional Use of Content</h3>
            <p>Content may be used for marketing and promotional purposes without compensation.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Privacy &amp; Data Processing</h3>
            <p>
              Your personal data is processed in accordance with our Privacy Policy and applicable laws, including GDPR and CCPA where applicable.
            </p>
            <p>
              By participating, you consent to receive communications related to Programs. Data may be transferred internationally using lawful safeguards.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Modifications</h3>
            <p>
              We reserve the right to update these Terms at any time. Continued participation constitutes acceptance of the revised Terms.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Force Majeure</h3>
            <p>
              We are not liable for delays or failures caused by events beyond reasonable control, including technical failures, natural disasters, or governmental actions.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Cookies and Analytics</h3>
            <p>Cookies and tracking technologies may be used.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Community Standards and Removal</h3>
            <p>Participation may be restricted or terminated without refund.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Governing Law &amp; Dispute Resolution</h3>
            <p>These Terms are governed by applicable U.S. federal and state laws.</p>
            <p>
              Any dispute shall be resolved through binding arbitration in the applicable U.S. federal and state laws under applicable arbitration rules. If any provision is found unenforceable, the remaining provisions shall remain in effect.
            </p>
            <p className="font-medium mt-6">
              By accessing or purchasing any Program from Bsovereign Group, you acknowledge that you have read, understood, and agreed to these Terms.
            </p>
          </div>
        </section>

        {/* Divider */}
        <hr className="border-border mb-16" />

        {/* Privacy Policy Section */}
        <section id="privacy" className="scroll-mt-32">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Privacy Policy</h1>
          <h2 className="text-lg md:text-xl font-semibold text-muted-foreground mb-4 md:mb-6">Bsovereign Group</h2>

          <div className="prose prose-sm md:prose-base prose-neutral dark:prose-invert max-w-none space-y-4 md:space-y-6">
            <p>
              This Privacy Policy describes how Bsovereign Group ("Company," "we," "us," or "our") collects, uses, discloses, and protects your information when you access our website, programs, communities, applications, and services, including Transitional Housing Maximized (THM) (collectively, the "Service").
            </p>
            <p>
              By using the Service, you agree to the collection and use of information in accordance with this Privacy Policy.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Controller</h3>
            <p>Bsovereign Group is the Data Controller responsible for processing your personal data.</p>
            <p>Address: 1825 Tahoe Court, Champaign, Illinois 61822, USA</p>
            <p>Email: info@bsovereigngroup.com</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Interpretation and Definitions</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Service refers to our website, digital education, live and recorded programs, communities (including Skool and Teams), applications, and related services.</li>
              <li>Personal Data means any information relating to an identified or identifiable individual.</li>
              <li>Usage Data means data collected automatically through use of the Service.</li>
              <li>You refers to the individual or legal entity accessing the Service.</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">How We Collect Your Data</h3>
            <p>We collect personal data through lawful means, including:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Online: when you submit forms, register for programs, join communities, or subscribe to communications</li>
              <li>Offline: when you attend live events, communicate with us directly, or engage in services</li>
              <li>Third Parties: public databases, marketing partners, social platforms, analytics tools, or payment processors</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Types of Data We Process</h3>
            <h4 className="font-semibold mt-4 mb-2">Personal Data may include:</h4>
            <ul className="list-disc pl-6 space-y-2">
              <li>Name</li>
              <li>Email address</li>
              <li>Phone number</li>
              <li>Address and billing details</li>
              <li>Account and participation data</li>
            </ul>
            <p>Payment information is processed securely by third-party providers and is not stored by us.</p>

            <h4 className="font-semibold mt-4 mb-2">Usage Data may include:</h4>
            <ul className="list-disc pl-6 space-y-2">
              <li>IP address</li>
              <li>Browser and device type</li>
              <li>Pages visited and time spent</li>
              <li>Diagnostic and analytics data</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Sensitive Data</h3>
            <p>We do not knowingly collect or process sensitive personal data, including but not limited to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Racial or ethnic origin</li>
              <li>Political or religious beliefs</li>
              <li>Health, genetic, or biometric data</li>
              <li>Sexual orientation</li>
              <li>Trade union membership</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Tracking, Cookies &amp; Analytics</h3>
            <p>We use cookies, pixels, and similar technologies for functionality, analytics, marketing, and service improvement.</p>

            <h4 className="font-semibold mt-4 mb-2">Google Analytics</h4>
            <p>We use Google Analytics or similar tools to understand usage patterns. You may opt out via browser settings or Google's opt-out tools.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Email Communications &amp; Marketing Consent</h3>
            <p>By providing your contact information, you consent to receive:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Transactional communications</li>
              <li>Educational content</li>
              <li>Marketing or promotional messages</li>
            </ul>
            <p>You may withdraw consent at any time via unsubscribe links or by contacting us.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Payments &amp; Transactions</h3>
            <p>
              Users may purchase products or services through the Service. Payments are processed by third-party processors (e.g., Stripe, BNPL providers). We do not store full payment credentials.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Advertising &amp; Remarketing</h3>
            <p>
              We may use remarketing and advertising services to display relevant ads to users who previously interacted with our Service. These services may use cookies or similar technologies.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Purpose of Processing</h3>
            <p>We process data to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide and maintain the Service</li>
              <li>Manage accounts and communities</li>
              <li>Process transactions</li>
              <li>Communicate with users</li>
              <li>Improve programs and content</li>
              <li>Conduct analytics and marketing</li>
              <li>Maintain security and compliance</li>
            </ul>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Sharing</h3>
            <p>We may share data with:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Service providers (CRM, analytics, email, payments)</li>
              <li>Affiliates and operational partners</li>
              <li>In connection with business transfers</li>
              <li>Legal authorities when required by law</li>
            </ul>
            <p>We do not sell personal data.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Retention</h3>
            <p>
              Personal data is retained only as long as necessary to fulfill contractual, legal, or operational obligations.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Transfers</h3>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Your Rights</h3>
            <h4 className="font-semibold mt-4 mb-2">GDPR (EU/EEA)</h4>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access, correct, or delete data</li>
              <li>Restrict or object to processing</li>
              <li>Data portability</li>
              <li>Withdraw consent</li>
            </ul>

            <h4 className="font-semibold mt-4 mb-2">CCPA / CPRA (California)</h4>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Know what data is collected</li>
              <li>Request correction or deletion</li>
              <li>Opt out of sharing (we do not sell data)</li>
              <li>Non-discrimination</li>
            </ul>

            <h4 className="font-semibold mt-4 mb-2">CalOPPA</h4>
            <p>You may visit our website anonymously. Policy updates are reflected by the "Last Updated" date.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Automated Decision-Making</h3>
            <p>
              You have the right not to be subject to decisions based solely on automated processing, except where permitted by law, contract, or consent.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Security</h3>
            <p>We use commercially reasonable safeguards. However, no system is completely secure.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Data Breach Notification</h3>
            <p>
              In the event of a data breach, we will notify affected users and relevant authorities as required by applicable law, including GDPR Article 33.
            </p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Children's Privacy</h3>
            <p>The Service is not intended for children under 13. We do not knowingly collect data from children.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Third-Party Links</h3>
            <p>We are not responsible for the privacy practices of third-party websites linked from our Service.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Changes to This Privacy Policy</h3>
            <p>We may update this Privacy Policy periodically. Continued use of the Service constitutes acceptance of changes.</p>

            <h3 className="text-base md:text-lg font-semibold mt-6 md:mt-8 mb-3 md:mb-4">Contact Us</h3>
            <p>Bsovereign Group</p>
            <p>Email: info@bsovereigngroup.com</p>
            <p>Address: 1825 Tahoe Court, Champaign, Illinois 61822, USA</p>
            <p>Website: https://www.bsovereigngroup.com</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 md:py-6 mt-12 md:mt-16">
        <div className="container px-4 md:px-6 text-center text-xs md:text-sm text-muted-foreground">
          © {new Date().getFullYear()} Bsovereign Group. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
