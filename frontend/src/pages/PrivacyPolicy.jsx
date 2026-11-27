import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="policy-page bg-luxury-black text-luxury-text py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-8 bg-luxury-card border border-luxury-border rounded-2xl p-8 md:p-12 shadow-2xl">
        <div className="text-center border-b border-luxury-border pb-6">
          <p className="text-luxury-gold text-xs uppercase tracking-widest font-semibold">Confidentiality &amp; Trust</p>
          <h1 className="font-serif text-3xl md:text-4xl text-luxury-gold mt-2">Privacy &amp; Data Protection Policy</h1>
          <p className="text-luxury-subtext text-xs mt-2">Alma Signature Patron Confidentiality Standard</p>
        </div>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">1. Personal Data Collected &amp; Scope</h2>
          <p>
            Alma Signature collects only the necessary personal data required to deliver our luxury fragrance services, process bespoke inquiries, and fulfill patron orders across Pakistan. Data collected includes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300 text-xs sm:text-sm">
            <li><strong>Patron Identification:</strong> Full Name and delivery contact details.</li>
            <li><strong>Communication Coordinates:</strong> Email address and direct contact telephone number.</li>
            <li><strong>Concierge &amp; Order Inquiries:</strong> Inquiry subject, bespoke messages, and consultation requests submitted via our Contact Concierge portal.</li>
            <li><strong>Technical &amp; Verification Metadata:</strong> Client IP address (recorded strictly for security, rate-limiting, and automated spam prevention) and submission timestamp.</li>
            <li><strong>Fulfillment Information:</strong> Physical shipping address and city for nationwide delivery dispatch.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">2. Purpose of Data Processing</h2>
          <p>
            We process client data solely for legitimate commercial purposes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300 text-xs sm:text-sm">
            <li>Dispatch and fulfillment of Extrait de Parfum orders across Karachi and nationwide.</li>
            <li>Direct communication regarding order status, tracking, and concierge inquiries.</li>
            <li>Protection against automated bot spam, fraudulent submissions, and platform abuse.</li>
            <li>Account administration for patrons registered on the Alma Signature platform.</li>
          </ul>
          <p className="text-zinc-400 text-xs italic pt-1">
            We hold patron trust sacred: Alma Signature never sells, rents, monetizes, or shares client personal information with unauthorized third-party commercial entities.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">3. Data Retention &amp; Management Oversight</h2>
          <p>
            Contact inquiries and order fulfillment records are retained within secure databases solely for customer service verification, dispute resolution, and order warranty support.
          </p>
          <div className="p-4 bg-luxury-black/60 border border-luxury-gold/30 rounded-xl text-xs space-y-2">
            <span className="text-luxury-gold font-semibold uppercase tracking-wider block">Policy Governance Notice</span>
            <p className="text-zinc-300">
              In accordance with our architectural governance standards, the formal long-term data retention schedule (e.g., standard archival or deletion intervals) remains subject to official Alma Signature Maison management sign-off.
            </p>
          </div>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">4. Security Infrastructure</h2>
          <p>
            Patron passwords and authentication credentials are protected using industry-standard cryptographic hashing. All API communications operate under parameterized SQL queries to prevent unauthorized data exposure or SQL injection attacks.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">5. Patron Rights &amp; Privacy Contact</h2>
          <p>
            Patrons may request access, rectification, or complete deletion of their personal communication records at any time by contacting the Alma Signature Concierge directly at:
          </p>
          <div className="pt-2">
            <a
              href="mailto:alma.signatureperfumes@gmail.com"
              className="text-luxury-gold hover:underline font-mono text-sm"
            >
              alma.signatureperfumes@gmail.com
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
