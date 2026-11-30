import React, { useState, useEffect } from 'react';
import { SERVICES_DATA } from '../data/clinicData';
import { useClinic } from '../context/BranchContext';
import { AppointmentFormData } from '../types';
import { WhatsAppIcon } from './common/WhatsAppIcon';
import { 
  Calendar, 
  Clock, 
  Phone, 
  User, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck,
  Send,
  RotateCcw
} from 'lucide-react';

/** Fired by the symptom checklist to drop its summary into the notes field */
export const PREFILL_NOTES_EVENT = 'appointment:prefill-notes';

// Local calendar date as YYYY-MM-DD (toISOString would use UTC and be a day behind in early-morning IST)
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const AppointmentSection: React.FC = () => {
  const clinic = useClinic();
  const today = localToday();

  const [formData, setFormData] = useState<AppointmentFormData>({
    patientName: '',
    phoneNumber: '',
    preferredDate: '',
    preferredTime: '11:00 AM',
    reasonForVisit: 'Cataract Consultation and Care',
    additionalMessage: '',
    consent: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Accept symptom notes from the checklist section
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const notes = (e as CustomEvent<string>).detail;
      setIsSubmitted(false);
      setFormData(prev => ({ ...prev, additionalMessage: notes }));
    };
    window.addEventListener(PREFILL_NOTES_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_NOTES_EVENT, onPrefill);
  }, []);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<AppointmentFormData | null>(null);

  // Validate Indian Phone Number
  const validatePhone = (phone: string): boolean => {
    // Strips spaces, hyphens, and +91
    const cleaned = phone.replace(/[\s\-]/g, '').replace(/^(\+91|91)/, '');
    return /^[6-9]\d{9}$/.test(cleaned);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear specific error on change
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.patientName.trim()) {
      newErrors.patientName = 'Please enter patient name.';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Please enter your phone number.';
    } else if (!validatePhone(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid 10-digit Indian phone number (starting with 6, 7, 8, or 9).';
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Please select a preferred date.';
    } else if (formData.preferredDate < today) {
      newErrors.preferredDate = 'Appointment date cannot be in the past.';
    }

    if (!formData.consent) {
      newErrors.consent = 'Your consent is required to contact you regarding this appointment.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Success state - prototype honestly indicates request ready
    setSubmittedData({ ...formData });
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setSubmittedData(null);
    setFormData({
      patientName: '',
      phoneNumber: '',
      preferredDate: '',
      preferredTime: '11:00 AM',
      reasonForVisit: 'Cataract Consultation and Care',
      additionalMessage: '',
      consent: true,
    });
    setErrors({});
  };

  // WhatsApp prefilled message link
  const getWhatsAppLink = (data: AppointmentFormData) => {
    const text = encodeURIComponent(
      `Hello ${clinic.name} (Dr. Deepa Tewari), I would like to request an eye appointment.\n\n` +
      `Patient Name: ${data.patientName}\n` +
      `Phone: ${data.phoneNumber}\n` +
      `Preferred Date: ${data.preferredDate}\n` +
      `Preferred Time: ${data.preferredTime} (within 11 AM - 2 PM)\n` +
      `Reason: ${data.reasonForVisit}\n` +
      (data.additionalMessage ? `Notes: ${data.additionalMessage}\n` : '') +
      `\nPlease let me know if this slot is available.`
    );
    return `https://wa.me/${clinic.whatsappNumber}?text=${text}`;
  };

  return (
    <section 
      id="appointment" 
      className="py-16 sm:py-24 bg-gradient-to-b from-teal-dark via-navy to-navy-dark text-white relative overflow-hidden"
      aria-labelledby="appointment-heading"
    >
      {/* Subtle organic light accent */}
      <div 
        className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-teal/20 rounded-full blur-3xl pointer-events-none -z-0"
        aria-hidden="true"
      />

      <div className="site-container relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Left Column: Context & Verified Timings (5 cols) */}
          <div className="lg:col-span-5 text-left">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-5 h-px bg-gold" aria-hidden="true"></span>
              <span className="text-xs font-semibold tracking-wider uppercase text-gold-light">
                Direct Appointment Request
              </span>
            </div>

            <h2 
              id="appointment-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight mb-5"
            >
              Plan Your Consultation with Dr. Deepa Tewari.
            </h2>

            <p className="text-steel-subtle text-base leading-relaxed mb-8">
              Fill out the appointment request form with your preferred consultation slot. Our clinic desk will review availability during consultation hours (11:00 AM – 2:00 PM).
            </p>

            {/* Quick Contact & Verification Card */}
            <div className="glass-dark p-6 rounded-2xl border border-white/15 space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Consultation Hours</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">
                    Monday to Sunday: <span className="text-gold-light font-medium">11:00 AM – 2:00 PM</span>
                  </p>
                  <p className="text-xs text-steel-light mt-1">
                    * Doctor timings subject to clinic confirmation on consultation day.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-white/10">
                <Phone className="w-5 h-5 text-teal-light shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Prefer to Call Directly?</h3>
                  <p className="text-xs text-steel-subtle mt-0.5">
                    Speak with our clinic reception directly for immediate slot queries.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <a 
                      href={`tel:${clinic.phones[0].raw}`}
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
                    >
                      {clinic.phones[0].number}
                    </a>
                    <a 
                      href={`tel:${clinic.phones[1].raw}`}
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
                    >
                      {clinic.phones[1].number}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-steel-subtle">
              <ShieldCheck className="w-4 h-4 text-gold" />
              <span>We respect patient privacy. Your information is never shared or stored insecurely.</span>
            </div>
          </div>

          {/* Right Column: High-Craft Glassmorphism Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl p-6 sm:p-8 glass-strong text-ink">
              
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="border-b border-steel/15 pb-4 mb-2">
                    <h3 className="font-display font-bold text-xl text-navy">
                      Request Consultation Slot
                    </h3>
                    <p className="text-xs text-charcoal-muted mt-1">
                      Complete this form to request your appointment with Dr. Deepa Tewari.
                    </p>
                  </div>

                  {/* Patient Name */}
                  <div>
                    <label htmlFor="patientName" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                      Patient Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        id="patientName"
                        name="patientName"
                        value={formData.patientName}
                        onChange={handleChange}
                        placeholder="e.g. Ramesh Chandra Sharma"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-navy bg-warm-ivory/50 focus:bg-white transition-all ${
                          errors.patientName ? 'border-red-500 focus:ring-red-400' : 'border-steel/30 focus:border-teal'
                        }`}
                        aria-invalid={!!errors.patientName}
                        aria-describedby={errors.patientName ? "patientName-error" : undefined}
                      />
                    </div>
                    {errors.patientName && (
                      <p id="patientName-error" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.patientName}</span>
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label htmlFor="phoneNumber" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                      Phone Number (for confirmation) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        placeholder="e.g. 9876543210 or +91 94540 77294"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-navy bg-warm-ivory/50 focus:bg-white transition-all ${
                          errors.phoneNumber ? 'border-red-500 focus:ring-red-400' : 'border-steel/30 focus:border-teal'
                        }`}
                        aria-invalid={!!errors.phoneNumber}
                        aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
                      />
                    </div>
                    {errors.phoneNumber && (
                      <p id="phoneNumber-error" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.phoneNumber}</span>
                      </p>
                    )}
                  </div>

                  {/* Date and Time Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Preferred Date */}
                    <div>
                      <label htmlFor="preferredDate" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                        Preferred Date <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <input
                          type="date"
                          id="preferredDate"
                          name="preferredDate"
                          min={today}
                          value={formData.preferredDate}
                          onChange={handleChange}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-navy bg-warm-ivory/50 focus:bg-white transition-all ${
                            errors.preferredDate ? 'border-red-500 focus:ring-red-400' : 'border-steel/30 focus:border-teal'
                          }`}
                          aria-invalid={!!errors.preferredDate}
                          aria-describedby={errors.preferredDate ? "preferredDate-error" : undefined}
                        />
                      </div>
                      {errors.preferredDate && (
                        <p id="preferredDate-error" className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{errors.preferredDate}</span>
                        </p>
                      )}
                    </div>

                    {/* Preferred Time Slot */}
                    <div>
                      <label htmlFor="preferredTime" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                        Time Slot (11 AM – 2 PM)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-steel">
                          <Clock className="w-4 h-4" />
                        </div>
                        <select
                          id="preferredTime"
                          name="preferredTime"
                          value={formData.preferredTime}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-steel/30 text-sm text-navy bg-warm-ivory/50 focus:bg-white focus:border-teal transition-all"
                        >
                          <option value="11:00 AM">11:00 AM</option>
                          <option value="11:30 AM">11:30 AM</option>
                          <option value="12:00 PM">12:00 PM</option>
                          <option value="12:30 PM">12:30 PM</option>
                          <option value="1:00 PM">1:00 PM</option>
                          <option value="1:30 PM">1:30 PM</option>
                        </select>
                      </div>
                    </div>

                  </div>

                  {/* Reason for Visit */}
                  <div>
                    <label htmlFor="reason-select" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                      Reason for Consultation
                    </label>
                    <select
                      id="reason-select"
                      name="reasonForVisit"
                      value={formData.reasonForVisit}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-steel/30 text-sm text-navy bg-warm-ivory/50 focus:bg-white focus:border-teal transition-all"
                    >
                      {SERVICES_DATA.map(s => (
                        <option key={s.id} value={s.title}>{s.title}</option>
                      ))}
                      <option value="Other Eye Consultation">Other Eye Consultation</option>
                    </select>
                  </div>

                  {/* Additional Message / Symptoms */}
                  <div>
                    <label htmlFor="additional-message" className="block text-xs font-semibold text-navy uppercase tracking-wider mb-1.5">
                      Symptoms / Notes (Optional)
                    </label>
                    <div className="relative">
                      <textarea
                        id="additional-message"
                        name="additionalMessage"
                        rows={2}
                        value={formData.additionalMessage}
                        onChange={handleChange}
                        placeholder="Mention any specific visual difficulties (e.g. night glare, blurred distance, prior eye surgery)..."
                        className="w-full px-4 py-2.5 rounded-xl border border-steel/30 text-sm text-navy bg-warm-ivory/50 focus:bg-white focus:border-teal transition-all resize-none"
                      />
                    </div>
                  </div>

                  {/* Consent Checkbox */}
                  <div>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        name="consent"
                        checked={formData.consent}
                        onChange={handleChange}
                        className="mt-0.5 rounded border-steel/40 text-teal focus:ring-teal w-4 h-4"
                      />
                      <span className="text-xs text-charcoal-muted leading-snug">
                        I consent to {clinic.name} contacting me via phone call or WhatsApp regarding this appointment request.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.consent}</span>
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl liquid-btn bg-teal hover:bg-teal-hover text-white font-semibold text-sm sm:text-base transition-all shadow-md hover:shadow-lg active:scale-[0.99]"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Appointment Request</span>
                    </button>
                    <p className="text-xs text-steel text-center mt-2">
                      Submitting prepares your request. Direct clinic confirmation is provided upon verification.
                    </p>
                  </div>

                </form>
              ) : (
                /* Honest Confirmation State (As Required by Section 19) */
                <div className="text-center py-4 space-y-6 animate-in fade-in duration-300">
                  <div className="w-14 h-14 rounded-full bg-teal-subtle text-teal flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8" />
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-2xl text-navy">
                      Your Appointment Request is Ready
                    </h3>
                    <p className="text-sm text-charcoal-muted mt-2 max-w-md mx-auto leading-relaxed">
                      Thank you, <strong className="text-navy">{submittedData?.patientName}</strong>. Please contact the clinic or verify via WhatsApp to confirm your slot with Dr. Deepa Tewari.
                    </p>
                  </div>

                  {/* Request Summary Box */}
                  <div className="p-4 rounded-xl bg-white/60 border border-white text-left text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-steel">Patient:</span>
                      <span className="font-semibold text-navy">{submittedData?.patientName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-steel">Contact Phone:</span>
                      <span className="font-semibold text-navy">{submittedData?.phoneNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-steel">Requested Date:</span>
                      <span className="font-semibold text-navy">{submittedData?.preferredDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-steel">Requested Time:</span>
                      <span className="font-semibold text-navy">{submittedData?.preferredTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-steel">Consultation Reason:</span>
                      <span className="font-semibold text-navy">{submittedData?.reasonForVisit}</span>
                    </div>
                    {submittedData?.additionalMessage && (
                      <div className="pt-2 border-t border-warm-border">
                        <span className="text-steel block mb-0.5">Notes:</span>
                        <span className="text-charcoal italic">{submittedData.additionalMessage}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick WhatsApp Action Button with Original Logo */}
                  {submittedData && (
                    <div className="space-y-3">
                      <a
                        href={getWhatsAppLink(submittedData)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-sm transition-all shadow-md active:scale-[0.99] group"
                      >
                        <WhatsAppIcon variant="brand" className="w-5 h-5 shrink-0 shadow-sm" />
                        <span>Send Details to Clinic WhatsApp (+91 94540 77294)</span>
                      </a>

                      <a
                        href={`tel:${clinic.phones[0].raw}`}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-steel/30 hover:border-teal text-navy font-medium text-xs transition-all"
                      >
                        <Phone className="w-3.5 h-3.5 text-teal" />
                        <span>Or Call Clinic Directly: {clinic.phones[0].number}</span>
                      </a>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs text-steel hover:text-navy underline underline-offset-2"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Submit another appointment request</span>
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
