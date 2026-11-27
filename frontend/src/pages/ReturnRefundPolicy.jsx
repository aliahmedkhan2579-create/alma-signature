import React from 'react';

export default function ReturnRefundPolicy() {
  return (
    <div className="policy-page bg-luxury-black text-luxury-text py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-8 bg-luxury-card border border-luxury-border rounded-2xl p-8 md:p-12">
        <div className="text-center border-b border-luxury-border pb-6">
          <p className="text-luxury-gold text-xs uppercase tracking-widest">Alma Signature Concierge Guarantee</p>
          <h1 className="font-serif text-3xl md:text-4xl text-luxury-gold mt-2">Return &amp; Refund Policy</h1>
          <p className="text-luxury-subtext text-xs mt-2">15-Day Luxury Trial Guarantee</p>
        </div>

        <section className="space-y-4 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">1. The 15-Day Fragrance Trial Guarantee</h2>
          <p>
            At Alma Signature, we stand behind the artistry and enduring quality of our pure perfume oil formulations. We provide an exclusive <strong className="text-luxury-text">15-Day Return Window</strong> starting from the recorded delivery date of your parcel.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-xl text-luxury-gold">2. Eligibility Criteria for Opened Bottles</h2>
          <div className="p-4 bg-luxury-black/70 border border-luxury-gold/40 rounded-xl space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-luxury-gold text-lg">✔</span>
              <p className="text-xs text-luxury-text leading-relaxed">
                <strong className="text-luxury-gold">Opened Bottles Permitted:</strong> Unlike conventional retail houses that reject opened packages, Alma Signature permits customer returns on unsealed perfumes if the scent does not suit your chemistry.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-luxury-gold text-lg">✔</span>
              <p className="text-xs text-luxury-text leading-relaxed">
                <strong className="text-luxury-gold">Usage Threshold:</strong> The bottle must have <strong className="text-white">no more than 10% of total liquid consumed</strong> (limited to reasonable personal testing sprays).
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-luxury-gold text-lg">✔</span>
              <p className="text-xs text-luxury-text leading-relaxed">
                <strong className="text-luxury-gold">Acceptable Condition &amp; Packaging:</strong> The glass bottle, atomiser cap, and outer presentation box must be returned clean, scratch-free, and undamaged.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-luxury-gold text-lg">✔</span>
              <p className="text-xs text-luxury-text leading-relaxed">
                <strong className="text-luxury-gold">Proof of Return Dispatch:</strong> The customer must provide official courier tracking / dispatch slip evidence when returning the parcel.
              </p>
            </div>
          </div>
        </section>

        {/* Client policy specific notice */}
        <section className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-xl space-y-2 text-xs text-amber-200">
          <div className="font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <span>⚠️</span> Notice Regarding Damaged or Incorrect Products
          </div>
          <p>
            Per client operating policy, damaged or incorrect products received are evaluated separately from the standard 15-day olfactory preference policy and require immediate photographic notification upon delivery before courier handover.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">3. How to Initiate a Return</h2>
          <p>
            1. Log in to your Alma Signature account and navigate to <strong className="text-luxury-gold">My Account &gt; Request Return</strong>.
          </p>
          <p>
            2. Select your order, specify the fragrance, confirm the usage level (&le;10%), and provide your return tracking details.
          </p>
          <p>
            3. Alternatively, contact our concierge directly via WhatsApp at <strong className="text-luxury-gold">0336 3468045</strong> or email <strong className="text-luxury-gold">alma.signatureperfumes@gmail.com</strong>.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">4. Refund Processing</h2>
          <p>
            Upon receipt and technical inspection of the returned bottle at our Karachi atelier (within 2-3 business days of receipt), eligible refunds will be transferred directly to the customer’s designated bank account or issued as store credit per your preference.
          </p>
        </section>
      </div>
    </div>
  );
}
