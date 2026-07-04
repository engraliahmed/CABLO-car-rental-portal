import React from 'react';

function TermsConditions() {
  return (
    <main className="bg-slate-50/50 min-h-screen pt-32 pb-20 px-8 md:px-12 lg:px-16">
      <div className="max-w-4xl mx-auto bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-sm">
        <span className="text-slate-800 font-bold uppercase tracking-widest text-[10px] md:text-xs bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/80 inline-block mb-4">Legal Document</span>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mb-2">Terms &amp; Conditions</h1>
        <p className="text-slate-400 text-xs md:text-sm font-semibold mb-8">Last Updated: June 21, 2026</p>
        
        <div className="space-y-8 text-slate-600 text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing, browsing, registering, or booking a vehicle through the Cablo Mobility platforms (website or mobile application), you agree to comply with and be bound by these Terms &amp; Conditions, our Privacy Policy, and any separate rental agreements signed during physical vehicle collection. If you do not agree to these terms, you must not use our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Renter Eligibility &amp; Requirements</h2>
            <p>
              To rent a vehicle from Cablo, the primary renter and all authorized additional drivers must meet the following criteria:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li><strong>Minimum Age:</strong> Must be at least 21 years old. Drivers between 21 and 25 years of age are subject to a Young Driver Surcharge dependent on the vehicle class.</li>
              <li><strong>Driver's License:</strong> Must possess a valid, full driver's license held for at least 1 year without major violations. International drivers must present their domestic license alongside an International Driving Permit (IDP) if required by law.</li>
              <li><strong>Payment Instrument:</strong> Must present a valid credit card or acceptable debit card in the primary driver's name with sufficient funds for the security deposit hold.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Booking, Deposit, &amp; Cancellation Policies</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li><strong>Reservations:</strong> A booking is confirmed only after email verification and credit card pre-authorization.</li>
              <li><strong>Security Deposit:</strong> A temporary safety block is placed on your card at pickup. This deposit is released in full immediately upon the vehicle's return, subject to inspection for damage or refueling/recharging discrepancies.</li>
              <li><strong>Cancellations:</strong> Cablo offers free cancellations up to 24 hours prior to the scheduled pickup. Cancellations within 24 hours are subject to a one-day rental charge administration fee.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Prohibited Vehicle Uses</h2>
            <p>
              Cablo vehicles are rented for standard travel purposes. Prohibited uses include, but are not limited to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li>Operating the vehicle under the influence of alcohol, drugs, or medications that impair driving ability.</li>
              <li>Towing or pushing other vehicles, off-road driving, or racing on racetracks.</li>
              <li>Carrying passengers or goods for hire (taxi services, ride-sharing, or commercial deliveries) unless explicitly authorized by a corporate contract.</li>
              <li>Sub-leasing or allowing unauthorized drivers to operate the vehicle.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">5. Damage, Insurance, &amp; Liability</h2>
            <p>
              All rentals include standard third-party liability insurance. However, the renter is responsible for the vehicle during the rental period:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li><strong>Damage Excess:</strong> In the event of an accident or theft, the renter's liability is capped at the designated insurance excess amount, unless collision damage waiver (CDW) extension protection was purchased.</li>
              <li><strong>Negligence:</strong> Renters will be fully liable for damages caused by driver negligence (e.g. driving through flood waters, misfueling, lost digital keys, or parking in unsafe areas).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">6. Contactless Entry &amp; App Telematics</h2>
            <p>
              When utilizing the Cablo mobile application for keyless entry and lock/unlock services, the renter acknowledges that Cablo monitors vehicle location, speed, fuel/battery level, and mechanical diagnostics via cellular telematics. This data is collected strictly for safety, theft prevention, and billing verification purposes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">7. Governing Law &amp; Jurisdiction</h2>
            <p>
              These Terms &amp; Conditions are governed by and construed in accordance with the laws of the country and state in which the rental pickup takes place. Any disputes arising out of or related to these terms shall be resolved exclusively within the appropriate courts of the respective rental jurisdiction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">8. Contact Information</h2>
            <p>
              For legal inquiries, violations reporting, or lease disputes, please reach out to our legal compliance office:
            </p>
            <p className="text-slate-500 font-semibold bg-slate-50 p-4 rounded-xl border border-slate-100">
              Email: legal@cablo.com<br/>
              Phone: +1 (800) 555-0199<br/>
              Address: Cablo Mobility Headquarters, Attn: Legal Compliance Division, London, UK
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export default TermsConditions;
