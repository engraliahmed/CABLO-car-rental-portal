import React from 'react';
import { useNavigate } from 'react-router-dom';

function Business() {
  const navigate = useNavigate();
  return (
    <main className="pt-20">
      {/* Hero Section: The Architectural Entry */}
      <section className="relative min-h-[500px] flex items-center overflow-hidden bg-surface">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 items-center w-full">
          <div className="z-10 order-2 lg:order-1">
            <span className="inline-block py-1 px-3 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant text-xs font-bold tracking-widest uppercase mb-6">Corporate Excellence</span>
            <h1 className="text-5xl lg:text-6xl font-headline font-extrabold text-primary tracking-tighter leading-[1.1] mb-8">
              The Fleet for <br/>Global Visionaries.
            </h1>
            <p className="text-on-surface-variant text-lg lg:text-xl max-w-md mb-10 leading-relaxed font-medium">
              Redefining executive travel through architectural precision and white-glove concierge service. Your journey is our blueprint.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-secondary text-on-secondary px-8 md:px-10 py-4 rounded-lg font-headline font-bold text-base hover:bg-secondary-container transition-all shadow-lg shadow-secondary/20"
              >
                Request Rates
              </button>
              <button 
                onClick={() => navigate('/search')}
                className="border-2 border-primary text-primary px-8 md:px-10 py-4 rounded-lg font-headline font-bold text-base hover:bg-primary hover:text-white transition-all"
              >
                View Fleet
              </button>
            </div>
          </div>
          <div className="relative order-1 lg:order-2 h-[350px] lg:h-[450px]">
            <div className="absolute inset-0 bg-surface-container-high rounded-3xl overflow-hidden transform lg:translate-x-12 lg:rotate-2 shadow-2xl">
              <img className="w-full h-full object-cover" data-alt="Sleek black high-end luxury sedan parked in front of a modern glass architectural building with sharp lines and cinematic lighting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTvA2ggVfJJs8SGDSQK_6BfzJ_tlWSILrIatH2cFrUF4siAFhGYd2v0hqceIzIuK9LyH58U7Ur-SrfyvK01WTdzTnN6AnUQhkN7Pvuo2Jy3q7jFIYzAnKizm_MDdhH8HogQf8V0kyI294RyRNGDdWACGhrPp-d4Q4zTqFYQ3xP-YonGzKVYwmJdlnTFn0niO19DDv3NNbNr6D0uLvbdQHwkcpxwHWKVDjyHiBwUcGvs7fOFfHqbyCljq4se9hvlR71FtOUA9JQn4M"/>
            </div>
          </div>
        </div>
        {/* Background Aesthetic Element */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10"></div>
      </section>

      {/* Corporate Fleet Solutions: The Gallery Frame */}
      <section className="py-16 md:py-24 bg-surface-container-low">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl lg:text-4xl font-headline font-bold text-primary tracking-tight mb-4">Corporate Fleet Solutions</h2>
              <p className="text-on-surface-variant text-base lg:text-lg">Bespoke mobility assets tailored to your organization’s scale and aesthetic standards.</p>
            </div>
            <div className="flex space-x-2">
              <button className="w-12 h-12 rounded-full border border-outline-variant flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                <span className="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
              </button>
              <button className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-secondary transition-all">
                <span className="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Fleet Card 1 */}
            <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-xl group hover:-translate-y-2 transition-all duration-500">
              <div className="aspect-video overflow-hidden">
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="Modern high-performance electric luxury SUV in a minimalist concrete showroom with professional studio lighting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1kQvvTUTBCYruzeDwFz5WnQFA5O9TSz8wek_HLYfmcaHcaOarJJB0plOQzx0aoeVE6vIpiZXr7AZIKKYWdQTSqrQYOz-RlOwKw0aqTemAGWwW1my3MyjhOTd85w0UGzc7y_SabYe4md2ZcoKticrxt7G3ezpQrUnAiz2GNQoAdNDYvC0xD-3IetOcbcnw55GejJP1mzRm76inrQY3krG4n1YLoOBwr32OlUuuh7m2MpVTe8SDBOgViiYpzvwIxktUfkzvILi5j34"/>
              </div>
              <div className="p-8">
                <h3 className="text-xl lg:text-2xl font-headline font-bold text-primary mb-2">Executive Class</h3>
                <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Unrivaled comfort for high-stakes transit and executive relocation.</p>
                <div className="flex items-center justify-between border-t border-surface-container pt-6">
                  <span className="text-secondary font-bold text-sm tracking-wide">12+ Models</span>
                  <span className="material-symbols-outlined text-primary" data-icon="trending_flat">trending_flat</span>
                </div>
              </div>
            </div>
            
            {/* Fleet Card 2 */}
            <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-xl group hover:-translate-y-2 transition-all duration-500">
              <div className="aspect-video overflow-hidden">
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="Interior of a luxury sedan showing fine leather stitching and brushed metal details in soft afternoon sunlight" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtY6MwBDZUt13ATVwWeB7jzcc189i85GzUuYKQ_JpXVPXSaHVGsfoe-lgmZIIQ-8nI2GOvbtH4PDYt3B5N0wQvodNsDakDLYAEVcpZASB4XqKgpX94ELf7XWaQ8c0VoGECitWGb8vvKvsjhPhq5gltuEUGePt0dVi-LKeJgwMg43Fi9hEzloqxKVy67gnsXGL0MFWPcQa-v2PuXxGGZCT-6bAdaPZqqY4ctH_Cl5fpT53pIjRxniKTNGMxQeg-pLlp_HbHokVPzFk"/>
              </div>
              <div className="p-8">
                <h3 className="text-xl lg:text-2xl font-headline font-bold text-primary mb-2">Signature Long-Term</h3>
                <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Multi-month fleet leasing with inclusive maintenance and insurance.</p>
                <div className="flex items-center justify-between border-t border-surface-container pt-6">
                  <span className="text-secondary font-bold text-sm tracking-wide">Custom Terms</span>
                  <span className="material-symbols-outlined text-primary" data-icon="trending_flat">trending_flat</span>
                </div>
              </div>
            </div>
            
            {/* Fleet Card 3 */}
            <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-xl group hover:-translate-y-2 transition-all duration-500">
              <div className="aspect-video overflow-hidden">
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" data-alt="Fleet of identical silver luxury sedans parked in a neat row under modern architectural cantilevered roofs" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDmOYhNKbwswl96hjxB5QfOdBQAMtduQ3H04Z-QOcQrlAr_boorY705PEdGa4XW_y1iIRx4mW-J6YLgPlWbZifPxHvEAf6nax5utwlJOE2Ae12WvahR1VSDUztiQQwNFV9Cm-WZYHt0CLl2WENcYab9hBAvo8dRduCzWO6sjhniFR1R_92Tm4tY0X1mnu-qOxDdi7F1F-e83UpKefPteEpxTa9vieaxU3QqQYcbAo0ynD3fIhG_i3GydbkxYB_4LtS0iHyrWnJSyA"/>
              </div>
              <div className="p-8">
                <h3 className="text-xl lg:text-2xl font-headline font-bold text-primary mb-2">Global Pool</h3>
                <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">Immediate access to top-tier mobility across 45 major business hubs.</p>
                <div className="flex items-center justify-between border-t border-surface-container pt-6">
                  <span className="text-secondary font-bold text-sm tracking-wide">Inter-City Access</span>
                  <span className="material-symbols-outlined text-primary" data-icon="trending_flat">trending_flat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Priority Support & Expense Management */}
      <section className="py-16 md:py-24 bg-surface">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Large Feature: Priority Support */}
            <div className="lg:col-span-7 bg-primary rounded-[2rem] p-10 md:p-12 text-white relative overflow-hidden flex flex-col justify-between min-h-[400px]">
              <div className="relative z-10">
                <div className="w-14 h-14 bg-secondary rounded-xl flex items-center justify-center mb-8">
                  <span className="material-symbols-outlined text-white text-xl" data-icon="support_agent">support_agent</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-headline font-bold mb-6">Priority Support 24/7</h2>
                <p className="text-primary-fixed-dim text-base md:text-lg max-w-md leading-relaxed">Dedicated account managers and a prioritized concierge line ensures your team never misses a beat, regardless of the time zone.</p>
              </div>
              <div className="relative z-10 mt-12 md:mt-auto">
                <button 
                  onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-tertiary-fixed text-on-tertiary-fixed font-bold px-6 py-3 rounded-lg hover:bg-tertiary-fixed-dim transition-all flex items-center gap-2 w-fit text-sm"
                >
                  Contact Concierge <span className="material-symbols-outlined text-lg" data-icon="north_east">north_east</span>
                </button>
              </div>
              <div className="absolute bottom-0 right-0 w-2/3 h-2/3 bg-gradient-to-tl from-primary-container/40 to-transparent pointer-events-none"></div>
            </div>
            
            {/* Small Feature: Expense Tools */}
            <div className="lg:col-span-5 grid grid-rows-2 gap-8">
              <div className="bg-surface-container-highest rounded-[2rem] p-8 md:p-10 flex flex-col justify-center shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <span className="material-symbols-outlined text-secondary" data-icon="analytics" style={{fontVariationSettings: "'FILL' 1"}}>analytics</span>
                  <h3 className="text-xl md:text-2xl font-headline font-bold text-primary">Expense Management</h3>
                </div>
                <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">Automated invoicing, direct ERP integration, and real-time fleet expenditure tracking.</p>
              </div>
              <div className="bg-tertiary-fixed/10 border border-tertiary-fixed/20 rounded-[2rem] p-8 md:p-10 flex flex-col justify-center shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <span className="material-symbols-outlined text-tertiary" data-icon="workspace_premium" style={{fontVariationSettings: "'FILL' 1"}}>workspace_premium</span>
                  <h3 className="text-xl md:text-2xl font-headline font-bold text-primary">Preferred Status</h3>
                </div>
                <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">Instant upgrades, complimentary insurance waivers, and exclusive event access for your team.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Join the Collective: Contact Form */}
      <section id="contact-form" className="py-16 md:py-24 bg-surface-container-low relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-headline font-extrabold text-primary mb-4 tracking-tight">Join the Collective</h2>
            <p className="text-on-surface-variant text-base md:text-lg">Partner with Stratos Mobility for a seamless corporate experience.</p>
          </div>
          <div className="bg-surface-container-lowest p-8 md:p-12 rounded-[2rem] shadow-xl border border-surface-container">
            <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(e) => {
              e.preventDefault();
              alert('Corporate inquiry submitted successfully! A representative will connect with you within 24 hours.');
            }}>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Full Name</label>
                <input className="w-full bg-surface-container border-0 rounded-xl p-4 focus:ring-2 focus:ring-secondary outline-none transition-all placeholder:text-outline-variant text-primary" placeholder="Julian Sterling" type="text"/>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Corporate Email</label>
                <input className="w-full bg-surface-container border-0 rounded-xl p-4 focus:ring-2 focus:ring-secondary outline-none transition-all placeholder:text-outline-variant text-primary" placeholder="j.sterling@precision.co" type="email"/>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Company</label>
                <input className="w-full bg-surface-container border-0 rounded-xl p-4 focus:ring-2 focus:ring-secondary outline-none transition-all placeholder:text-outline-variant text-primary" placeholder="Precision Collective" type="text"/>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Estimated Fleet Size</label>
                <select className="w-full bg-surface-container border-0 rounded-xl p-4 focus:ring-2 focus:ring-secondary outline-none transition-all text-primary">
                  <option>5 - 20 Vehicles</option>
                  <option>20 - 100 Vehicles</option>
                  <option>100+ Global Assets</option>
                </select>
              </div>
              <div className="md:col-span-2 space-y-2 mt-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-1">Strategic Requirements</label>
                <textarea className="w-full bg-surface-container border-0 rounded-xl p-4 focus:ring-2 focus:ring-secondary outline-none transition-all placeholder:text-outline-variant text-primary resize-none" placeholder="Briefly describe your mobility needs..." rows="4"></textarea>
              </div>
              <div className="md:col-span-2 pt-6">
                <button className="w-full bg-primary text-white py-4 rounded-xl font-headline font-bold text-base hover:bg-secondary transition-all shadow-md active:scale-[0.99] active:shadow-sm" type="submit">
                  Submit Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Aesthetic Floating Element */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-tertiary-fixed/20 rounded-full blur-[100px] -z-10"></div>
      </section>
    </main>
  );
}

export default Business;
