import React from 'react';

function PrivacyPolicy() {
  return (
    <main className="bg-slate-50/50 min-h-screen pt-32 pb-20 px-8 md:px-12 lg:px-16">
      <div className="max-w-4xl mx-auto bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-sm">
        <span className="text-slate-800 font-bold uppercase tracking-widest text-[10px] md:text-xs bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/80 inline-block mb-4">Legal Document</span>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mb-2">Privacy Policy</h1>
        <p className="text-slate-400 text-xs md:text-sm font-semibold mb-8">Last Updated: June 21, 2026</p>
        
        <div className="space-y-8 text-slate-600 text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Introduction</h2>
            <p>
              Welcome to Cablo Mobility. We value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, share, and protect your information when you use our website, mobile application, and vehicle rental services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Information We Collect</h2>
            <p>
              We collect information to provide better services to all our users. The types of personal data we collect include:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li><strong>Identity Information:</strong> First name, last name, date of birth, driver's license number, and passport details.</li>
              <li><strong>Contact Information:</strong> Email address, phone number, and billing/mailing address.</li>
              <li><strong>Financial Information:</strong> Credit card details, debit card details, and billing transactions history.</li>
              <li><strong>Telematics and Vehicle Data:</strong> GPS location, fuel/battery status, mileage, and vehicle lock/unlock logs when using our digital key system.</li>
              <li><strong>Technical Data:</strong> IP address, browser type, operating system, and app usage stats.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. How We Use Your Data</h2>
            <p>
              We use your personal data in accordance with applicable laws, primarily to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li>Facilitate, verify, and complete your vehicle reservations and rentals.</li>
              <li>Enable contactless entry and digital key ignition via the Cablo mobile app.</li>
              <li>Process secure payments, handle deposits, and prevent billing fraud.</li>
              <li>Provide roadside assistance, customer support, and emergency services.</li>
              <li>Comply with local traffic laws, regulatory compliance, and insurance obligations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Sharing of Information</h2>
            <p>
              We do not sell your personal data. We may share your information with trusted third parties in the following scenarios:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li><strong>Service Providers:</strong> Payment processors, database managers, and telematics systems suppliers.</li>
              <li><strong>Insurance Companies:</strong> To handle damage claims, liability checks, and coverage policies.</li>
              <li><strong>Legal Authorities:</strong> When required by law, subpoena, or to report traffic violations or unpaid toll fees.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">5. Data Security</h2>
            <p>
              We have implemented robust administrative, technical, and physical security measures to protect your personal data from unauthorized access, disclosure, alteration, or destruction. However, please note that no internet transmission or storage system is 100% secure.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">6. Your Rights</h2>
            <p>
              Depending on your jurisdiction, you have specific rights regarding your personal information under modern data protection regulations (such as GDPR, CCPA, or applicable local data laws):
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-500">
              <li>The right to access, update, or correct your personal information.</li>
              <li>The right to request the erasure of your personal data from our active systems.</li>
              <li>The right to object to or restrict processing of your personal data.</li>
              <li>The right to withdraw consent at any time for consent-based data operations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">7. Changes to This Policy</h2>
            <p>
              We may update our Privacy Policy from time to time to reflect changes in our operational procedures or legal requirements. We will notify you of any material changes by updating the "Last Updated" date at the top of this document or sending you a direct notification.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">8. Contact Us</h2>
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy, please contact our Data Protection Officer at:
            </p>
            <p className="text-slate-500 font-semibold bg-slate-50 p-4 rounded-xl border border-slate-100">
              Email: privacy@cablo.com<br/>
              Phone: +1 (800) 555-0199<br/>
              Address: Cablo Mobility Headquarters, Attn: Legal Department, London, UK
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export default PrivacyPolicy;
