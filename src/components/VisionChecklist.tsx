import React, { useState } from 'react';
import { useClinic, useDoctor } from '../context/BranchContext';
import { useLang } from '../lib/i18n';
import { PREFILL_NOTES_EVENT } from './AppointmentSection';
import { CheckSquare, Square, ClipboardCheck, ArrowDownCircle, Info, Sparkles } from 'lucide-react';

/** Label and description of each symptom are in the locale files: checklist.symptoms.<id> */
interface SymptomOption {
  id: string;
  category: 'Cataract Suspect' | 'Refractive / Strain' | 'Surface / Dry Eye' | 'General';
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  { id: 'cloudy', category: 'Cataract Suspect' },
  { id: 'glare', category: 'Cataract Suspect' },
  { id: 'reading', category: 'Refractive / Strain' },
  { id: 'strain', category: 'Refractive / Strain' },
  { id: 'dryness', category: 'Surface / Dry Eye' },
  { id: 'frequent-change', category: 'General' },
];

export const VisionChecklist: React.FC = () => {
  const { t, lang } = useLang();
  const clinic = useClinic();
  const doctor = useDoctor();
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const selectedLabels = SYMPTOM_OPTIONS
    .filter(s => selectedSymptoms.includes(s.id))
    .map(s => t(`checklist.symptoms.${s.id}.label`));

  const handleCopyNotes = async () => {
    if (selectedLabels.length === 0) return;
    const notes = t('checklist.notes.copy', { doctor: doctor.name, list: selectedLabels.join('\n- '), clinic: clinic.name });
    let ok = false;
    try {
      await navigator.clipboard.writeText(notes);
      ok = true;
    } catch {
      // Clipboard API blocked (insecure context / permissions) - fall back to a hidden textarea
      const helper = document.createElement('textarea');
      helper.value = notes;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      ok = document.execCommand('copy');
      helper.remove();
    }
    setCopyState(ok ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 2500);
  };

  const handlePreFillAppointment = () => {
    if (selectedLabels.length > 0) {
      // AppointmentSection listens for this and writes it into its form state
      window.dispatchEvent(
        new CustomEvent<string>(PREFILL_NOTES_EVENT, {
          detail: t('checklist.notes.prefill', { list: selectedLabels.join(', ') }),
        })
      );
    }
    document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      id="vision-checklist"
      className="py-14 sm:py-20 relative"
      aria-labelledby="checklist-title"
    >
      <div className="site-container">
        
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 text-gold-hover border border-gold/30 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>{t('checklist.badge')}</span>
            </div>
            
            <h2 
              id="checklist-title"
              className={`font-display text-2xl sm:text-3xl font-bold text-navy ${lang === 'hi' ? '' : 'tracking-tight'}`}
            >
              {t('checklist.title')}
            </h2>
            
            <p className="mt-3 text-sm sm:text-base text-charcoal-muted max-w-xl mx-auto leading-relaxed">
              {t('checklist.intro', { doctor: doctor.name })}
            </p>
          </div>

          {/* Symptom Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {SYMPTOM_OPTIONS.map((symptom) => {
              const isChecked = selectedSymptoms.includes(symptom.id);
              return (
                <button
                  type="button"
                  key={symptom.id}
                  onClick={() => toggleSymptom(symptom.id)}
                  aria-pressed={isChecked}
                  className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                    isChecked 
                      ? 'bg-teal-subtle/90 backdrop-blur-md border-teal shadow-liquid' 
                      : 'bg-white/70 backdrop-blur-md border-white shadow-liquid hover:border-teal/40'
                  }`}
                >
                  <div className={`mt-0.5 shrink-0 ${isChecked ? 'text-teal' : 'text-steel'}`}>
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 fill-teal text-white" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold ${isChecked ? 'text-teal-hover' : 'text-navy'}`}>
                        {t(`checklist.symptoms.${symptom.id}.label`)}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-muted mt-1 leading-relaxed">
                      {t(`checklist.symptoms.${symptom.id}.description`)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dynamic Summary Panel */}
          <div className="glass-panel rounded-2xl p-6 ">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-steel">
                  {t('checklist.selected', { n: selectedSymptoms.length })}
                </p>
                <p className="text-sm font-medium text-navy mt-1">
                  {selectedSymptoms.length === 0 
                    ? t('checklist.empty')
                    : selectedLabels.join(' • ')
                  }
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                <button
                  type="button"
                  disabled={selectedSymptoms.length === 0}
                  onClick={handleCopyNotes}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-steel/30 text-xs font-semibold text-navy hover:bg-warm-card disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4 text-teal" />
                  <span>{copyState === 'copied' ? t('checklist.copied') : copyState === 'failed' ? t('checklist.copyFailed') : t('checklist.copy')}</span>
                </button>

                <button
                  type="button"
                  disabled={selectedSymptoms.length === 0}
                  onClick={handlePreFillAppointment}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg liquid-btn bg-teal hover:bg-teal-hover text-white text-xs font-semibold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowDownCircle className="w-4 h-4" />
                  <span>{t('checklist.include')}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-warm-border/60 flex items-start gap-2 text-xs text-steel">
              <Info className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
              <span>{t('checklist.disclaimer')}</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
