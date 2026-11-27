import React from 'react';

export default function ShippingPolicy() {
  return (
    <div className="policy-page bg-luxury-black text-luxury-text py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-8 bg-luxury-card border border-luxury-border rounded-2xl p-8 md:p-12">
        <div className="text-center border-b border-luxury-border pb-6">
          <p className="text-luxury-gold text-xs uppercase tracking-widest">Alma Signature Logistics</p>
          <h1 className="font-serif text-3xl md:text-4xl text-luxury-gold mt-2">Shipping &amp; Delivery Policy</h1>
          <p className="text-luxury-subtext text-xs mt-2">Effective as of 2026 • Official Protocol</p>
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-xl text-luxury-gold">1. Delivery Zones &amp; Rates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-luxury-black/70 border border-luxury-border rounded-xl">
              <span className="text-luxury-gold font-semibold text-sm block">Karachi Metropolitan Area</span>
              <p className="text-2xl font-mono text-white mt-1">FREE (Rs. 0)</p>
              <p className="text-xs text-luxury-subtext mt-2">
                All addresses within Karachi city limits receive complimentary express delivery handled by Alma Signature's direct fleet.
              </p>
            </div>
            <div className="p-4 bg-luxury-black/70 border border-luxury-border rounded-xl">
              <span className="text-luxury-gold font-semibold text-sm block">All Other Cities Across Pakistan</span>
              <p className="text-2xl font-mono text-white mt-1">Rs. 250 Flat Rate</p>
              <p className="text-xs text-luxury-subtext mt-2">
                Nationwide express delivery covering Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, and all regional districts.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">2. Delivery Timeframe</h2>
          <p>
            All standard orders are dispatched from our Karachi atelier within 24 business hours of order confirmation.
          </p>
          <p>
            Estimated transit time is <strong className="text-luxury-text">3 to 4 working days</strong> nationwide. In cases of peak holiday demand or extreme weather, minor courier adjustments may occur.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">3. Signature Packaging</h2>
          <p>
            Every fragrance bottle is secured in our custom-molded rigid presentation box, wrapped with tamper-evident golden seal tape, and cushioned within heavy shock-absorbent shipping cartons to guarantee pristine arrival.
          </p>
        </section>

        <section className="space-y-3 text-sm text-luxury-subtext leading-relaxed">
          <h2 className="font-serif text-xl text-luxury-gold">4. Order Verification</h2>
          <p>
            For Cash on Delivery (COD) orders, our dispatch coordinator may contact you via WhatsApp or phone call at <strong className="text-luxury-gold">0336 3468045</strong> to verify delivery coordinates prior to dispatch.
          </p>
        </section>
      </div>
    </div>
  );
}
