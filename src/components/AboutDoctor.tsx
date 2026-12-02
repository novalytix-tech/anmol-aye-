import React from 'react';
import { useClinic } from '../context/BranchContext';
import { DOCTOR } from '../data/clinicData';
import { SectionHeader } from './common/SectionHeader';
import { Calendar, CheckCircle2, GraduationCap, Hospital, Phone, ScanEye, Glasses } from 'lucide-react';

const SPECIALITY_ICONS = [ScanEye, Glasses];

export const AboutDoctor: React.FC = () => {
  const clinic = useClinic();
  const phone = clinic.phones[0];

  return (
    <section id="about-doctor" className="py-14 sm:py-20 lg:py-24 bg-surface-light" aria-labelledby="about-doctor-title">
      <div className="site-container">
        <div id="about-doctor-title">
          <SectionHeader
            eyebrow="About the doctor"
            title={DOCTOR.name}
            description={`${DOCTOR.title} (${DOCTOR.qualifications.join(', ')}), specialising in phaco (cataract) surgery and refractive care. She sees patients at both clinics in Kanpur.`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Qualifications, specialities, former hospitals */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-warm-border shadow-subtle">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-teal">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                Qualifications
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {DOCTOR.qualifications.map(q => (
                  <li key={q} className="px-3 py-1 rounded-lg bg-teal-subtle text-teal-dark font-display font-bold text-base">
                    {q}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {DOCTOR.specialities.map((s, i) => {
                const Icon = SPECIALITY_ICONS[i % SPECIALITY_ICONS.length];
                return (
                  <div key={s.title} className="p-5 rounded-2xl bg-white border border-warm-border shadow-subtle flex gap-3.5">
                    <span className="w-10 h-10 shrink-0 rounded-xl bg-teal-subtle text-teal flex items-center justify-center" aria-hidden="true">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-navy text-base">{s.title}</h3>
                      <p className="mt-0.5 text-sm text-ink leading-relaxed">{s.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-white border border-warm-border shadow-subtle">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-teal">
                <Hospital className="w-4 h-4" aria-hidden="true" />
                Former eye surgeon at
              </h3>
              <ol className="mt-4 relative border-l-2 border-teal/25 ml-1.5 space-y-4">
                {DOCTOR.formerHospitals.map(h => (
                  <li key={h.name} className="pl-5 relative">
                    <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-white border-2 border-teal" aria-hidden="true" />
                    <p className="font-semibold text-navy leading-snug">{h.name}</p>
                    <p className="text-sm text-ink-muted">{h.place}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Services from her clinic board */}
          <div className="lg:col-span-7">
            <div className="h-full p-5 sm:p-7 rounded-2xl bg-white border border-warm-border shadow-subtle flex flex-col">
              <h3 className="font-display font-bold text-navy text-xl">
                Services <span lang="hi" className="text-ink-muted font-semibold">· सुविधाएं</span>
              </h3>
              <ul className="mt-4 divide-y divide-warm-border">
                {DOCTOR.services.map(s => (
                  <li key={s.en} className="flex items-start gap-3 py-3.5">
                    <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-teal" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold text-navy leading-snug">{s.en}</span>
                      <span lang="hi" className="block mt-0.5 text-sm text-ink leading-snug">
                        {s.hi}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-ink-muted">CGHS and all TPA (mediclaim) are accepted.</p>

              <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-3">
                <a
                  href="#appointment"
                  onClick={e => {
                    e.preventDefault();
                    document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl liquid-btn bg-teal hover:bg-teal-hover text-white text-sm font-semibold shadow-sm active:scale-[0.98]"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Book Appointment
                </a>
                <a
                  href={`tel:${phone.raw}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-surface-light text-navy border border-steel-border text-sm font-semibold"
                >
                  <Phone className="w-4 h-4 text-teal" aria-hidden="true" />
                  Call {phone.number}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
