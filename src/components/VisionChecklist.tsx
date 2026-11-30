import React, { useState } from 'react';
import { useClinic } from '../context/BranchContext';
import { PREFILL_NOTES_EVENT } from './AppointmentSection';
import { CheckSquare, Square, ClipboardCheck, ArrowDownCircle, Info, Sparkles } from 'lucide-react';

interface SymptomOption {
  id: string;
  label: string;
  description: string;
  category: 'Cataract Suspect' | 'Refractive / Strain' | 'Surface / Dry Eye' | 'General';
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  { id: 'cloudy', label: 'Cloudy or Hazy Vision', description: 'Objects look like looking through frosted glass or a smoky window', category: 'Cataract Suspect' },
  { id: 'glare', label: 'Glare / Halos around Lights', description: 'Headlights and street lamps have dazzling starbursts or halos at night', category: 'Cataract Suspect' },
  { id: 'reading', label: 'Difficulty with Small Print', description: 'Holding phone or books at arm\'s length to focus, or needing brighter light', category: 'Refractive / Strain' },
  { id: 'strain', label: 'Headaches After Screen Work', description: 'Tension, tired forehead, or eye fatigue after prolonged computer or phone use', category: 'Refractive / Strain' },
  { id: 'dryness', label: 'Gritty, Burning or Watery Eyes', description: 'Feeling like sand is in the eye, excessive tearing, or burning sensation', category: 'Surface / Dry Eye' },
  { id: 'frequent-change', label: 'Recent Change in Glasses Number', description: 'New spectacles feel inaccurate within a short time of prescription', category: 'General' },
];

export const VisionChecklist: React.FC = () => {
  const clinic = useClinic();
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const selectedLabels = SYMPTOM_OPTIONS
    .filter(s => selectedSymptoms.includes(s.id))
    .map(s => s.label);

  const handleCopyNotes = async () => {
    if (selectedLabels.length === 0) return;
    const notes = `Consultation Symptoms Summary for Dr. Deepa Tewari:\n- ${selectedLabels.join('\n- ')}\n(Prepared at ${clinic.name} Website)`;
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
          detail: `Patient symptoms noted for consultation: ${selectedLabels.join(', ')}.`,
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
              <span>Interactive Pre-Visit Tool</span>
            </div>
            
            <h2 
              id="checklist-title"
              className="font-display text-2xl sm:text-3xl font-bold text-navy tracking-tight"
            >
              Consultation Readiness & Symptom Checklist
            </h2>
            
            <p className="mt-3 text-sm sm:text-base text-charcoal-muted max-w-xl mx-auto leading-relaxed">
              Select any visual sensations you or your family member are experiencing. You can generate a summary to bring to your consultation with Dr. Deepa Tewari.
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
                        {symptom.label}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-muted mt-1 leading-relaxed">
                      {symptom.description}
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
                  Selected Symptoms ({selectedSymptoms.length} chosen)
                </p>
                <p className="text-sm font-medium text-navy mt-1">
                  {selectedSymptoms.length === 0 
                    ? "Click on symptoms above to prepare your consultation notes." 
                    : selectedLabels.join(' • ')
                  }
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  disabled={selectedSymptoms.length === 0}
                  onClick={handleCopyNotes}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-steel/30 text-xs font-semibold text-navy hover:bg-warm-card disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4 text-teal" />
                  <span>{copyState === 'copied' ? 'Copied to Clipboard!' : copyState === 'failed' ? 'Copy failed, select text manually' : 'Copy Summary'}</span>
                </button>

                <button
                  type="button"
                  disabled={selectedSymptoms.length === 0}
                  onClick={handlePreFillAppointment}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg liquid-btn bg-teal hover:bg-teal-hover text-white text-xs font-semibold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowDownCircle className="w-4 h-4" />
                  <span>Include in Appointment</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-warm-border/60 flex items-center gap-2 text-xs text-steel">
              <Info className="w-3.5 h-3.5 text-teal shrink-0" />
              <span>This checklist is an educational preparation aid and does not constitute a diagnostic medical result. Full evaluation takes place in person at the clinic.</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
