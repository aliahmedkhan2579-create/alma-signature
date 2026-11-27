import React from 'react';

export default function TermsAndConditions() {
  return (
    <div className="policy-page bg-luxury-black text-luxury-text py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-8 bg-luxury-card border border-luxury-border rounded-2xl p-8 md:p-12">
        <div className="text-center border-b border-luxury-border pb-6">
          <p className="text-luxury-gold text-xs uppercase tracking-widest">Legal Notice</p>
          <h1 className="font-serif text-3xl md:text-4xl text-luxury-gold mt-2">Terms &amp; Conditions</h1>
          <p className="text-luxury-subtext text-xs mt-2">Alma Signature E-Commerce Terms</p>
        </div>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">1. General Overview</h2>
          <p>
            By accessing and placing orders through Alma Signature, you agree to comply with and be bound by the following terms of purchase and service. All prices are listed in Pakistani Rupees (PKR) and include standard local packaging.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">2. Product Authenticity &amp; Formulation</h2>
          <p>
            All products are handcrafted with 100% pure imported perfume oils. Natural botanical extracts may exhibit slight batch-to-batch variations in color or natural sediment without compromising fragrance composition or performance.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">3. Payment &amp; Cancellation</h2>
          <p>
            Payments may be executed via Cash on Delivery (COD) or Direct Bank Transfer (BACS). For bank transfers, orders are dispatched once payment is verified by our finance team. Orders may be cancelled prior to dispatch by contacting concierge support.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">4. Governing Jurisdiction</h2>
          <p>
            These terms are governed by and construed in accordance with the laws of Pakistan, under the jurisdiction of the courts of Karachi.
          </p>
        </section>
      </div>
    </div>
  );
}
