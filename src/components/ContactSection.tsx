import React from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { SectionHeader } from './common/SectionHeader';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { 
  MapPin, 
  Phone, 
  Clock, 
  Navigation, 
  ExternalLink, 
  Building2
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const whatsappInquiryUrl = `https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Hello Anmol Eye Clinic, I would like to inquire about consultation timings and book an eye appointment with Dr. Deepa Tewari in Yashoda Nagar, Kanpur."
  )}`;

  return (
    <section 
      id="location" 
      className="py-16 sm:py-24 bg-warm-ivory relative"
      aria-labelledby="contact-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Clinic Location & Contact"
          title="Visiting Anmol Eye Clinic in Yashoda Nagar."
          description="Find us easily in Shankaracharya Nagar, Kanpur. We are conveniently situated near Shukla Bakery and Central Bank of India."
        />

        {/* Location & Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Clinic Contact Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Address Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-warm-border shadow-subtle">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal-subtle text-teal flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal block">
                    Clinic Address
                  </span>
                  <h3 className="font-display font-bold text-lg text-navy mt-1">
                    {CLINIC_INFO.name}
                  </h3>
                  <address className="not-italic text-sm text-charcoal-muted mt-2 leading-relaxed">
                    <p>{CLINIC_INFO.address.street}</p>
                    <p>{CLINIC_INFO.address.area}, {CLINIC_INFO.address.city}</p>
                    <p>{CLINIC_INFO.address.state} — {CLINIC_INFO.address.pincode}</p>
                    <p className="text-xs font-medium text-navy mt-1.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-gold" />
                      Landmark: {CLINIC_INFO.address.landmark}
                    </p>
                  </address>

                  <div className="mt-5">
                    <a
                      href={CLINIC_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-navy hover:bg-navy-light rounded-lg transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 text-gold" />
                      <span>Get Directions on Google Maps</span>
                      <ExternalLink className="w-3 h-3 text-steel-light" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Phone Numbers Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-warm-border shadow-subtle">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold-subtle text-gold flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal block">
                    Phone Numbers
                  </span>
                  <h3 className="font-display font-bold text-lg text-navy mt-1">
                    Call for Appointments
                  </h3>
                  <p className="text-xs text-steel mt-1">
                    Touch number to dial directly from your smartphone:
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {CLINIC_INFO.phones.map((p) => (
                      <a
                        key={p.raw}
                        href={`tel:${p.raw}`}
                        className="flex items-center justify-between p-3 rounded-xl bg-warm-ivory border border-warm-border hover:border-teal transition-all group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Phone className="w-4 h-4 text-teal group-hover:scale-110 transition-transform" />
                          <div>
                            <span className="text-xs text-steel block leading-none">{p.label}</span>
                            <span className="text-sm font-bold text-navy mt-0.5 block">{p.number}</span>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-teal group-hover:underline">
                          Call Now
                        </span>
                      </a>
                    ))}
                  </div>

                  {/* Direct WhatsApp Channel with Original Logo */}
                  <div className="mt-4 pt-4 border-t border-warm-border/60">
                    <a
                      href={whatsappInquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2.5 p-3 rounded-xl bg-white hover:bg-emerald-50 text-navy border border-emerald-300 hover:border-[#25D366] transition-all text-xs font-semibold shadow-subtle group"
                    >
                      <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0" />
                      <span className="group-hover:text-emerald-800 transition-colors">Inquire via WhatsApp (+91 94540 77294)</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Timings Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-warm-border shadow-subtle">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal/10 text-teal flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal block">
                    Consultation Hours
                  </span>
                  <h3 className="font-display font-bold text-lg text-navy mt-1">
                    {CLINIC_INFO.timings.days}
                  </h3>
                  <p className="text-base font-bold text-teal mt-1">
                    {CLINIC_INFO.timings.hours}
                  </p>
                  <p className="text-xs text-charcoal-muted mt-2 leading-relaxed">
                    {CLINIC_INFO.timings.verificationNotice}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Maps & Landmark Context (7 cols) */}
          <div className="lg:col-span-7 flex flex-col h-full">
            
            <div className="bg-white rounded-2xl p-6 border border-warm-border shadow-subtle flex-1 flex flex-col">
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-navy">
                    Clinic Location in Yashoda Nagar
                  </h3>
                  <p className="text-xs text-steel mt-0.5">
                    Kanpur, Uttar Pradesh 208011
                  </p>
                </div>
                
                <span className="px-3 py-1 rounded-full bg-warm-ivory text-teal text-xs font-medium border border-warm-border">
                  Kanpur South
                </span>
              </div>

              {/* Responsive Embedded Google Map */}
              <div className="w-full h-[320px] sm:h-[400px] rounded-xl overflow-hidden border border-steel/20 relative bg-surface">
                <iframe
                  title="Anmol Eye Clinic Location Map"
                  src="https://maps.google.com/maps?q=Yashoda+Nagar+Kanpur+Shukla+Bakery&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  aria-label="Google Map showing Yashoda Nagar Kanpur location"
                />
              </div>

              {/* Landmark Guidance Card */}
              <div className="mt-5 p-4 rounded-xl bg-warm-ivory border border-warm-border">
                <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-teal" />
                  How to Reach the Clinic
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-charcoal-muted">
                  <div>
                    <span className="font-semibold text-navy block">From By-pass / Highway:</span>
                    <span>Reach Yashoda Nagar main intersection, proceed towards Shankaracharya Nagar lane near Central Bank.</span>
                  </div>
                  <div>
                    <span className="font-semibold text-navy block">Key Landmark:</span>
                    <span>Look for Shukla Bakery on the approach road (R-26). Ask locally for Dr. Deepa Tewari's clinic.</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
