import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BRANCHES, BRANCHES_HI, BranchId, CLINIC_INFO, DOCTOR, DOCTOR_L10N } from '../data/clinicData';
import { useLang, type Lang } from '../lib/i18n';

const STORAGE_KEY = 'clinic-branch';

/** Doctor's name and former hospitals in a language (Hinglish uses the Latin-script names) */
export const doctorFor = (lang: Lang = 'en') => {
  const pick = (t: { en: string; hi: string }) => (lang === 'hi' ? t.hi : t.en);
  return {
    name: pick(DOCTOR_L10N.name),
    qualifications: DOCTOR.qualifications,
    credentials: DOCTOR.qualifications.join(', '),
    formerHospitals: DOCTOR_L10N.formerHospitals.map(h => ({ name: pick(h.name), place: pick(h.place) })),
    photo: DOCTOR.photo,
  };
};

/** The doctor's details in the current language */
export const useDoctor = () => doctorFor(useLang().lang);

/** Branch + shared clinic info. In Hindi, names and addresses come from BRANCHES_HI. */
const buildClinic = (id: BranchId, lang: Lang = 'en') => {
  const base = { ...CLINIC_INFO, ...BRANCHES[id] };
  if (lang !== 'hi') return base;
  const hi = BRANCHES_HI[id];
  return {
    ...base,
    name: hi.name as string,
    area: hi.area as string,
    shortAddress: hi.shortAddress as string,
    landmarkShort: hi.landmarkShort as string,
    address: { ...base.address, ...hi.address } as typeof base.address,
    doctor: { ...base.doctor, name: DOCTOR_L10N.name.hi },
  };
};

type Clinic = ReturnType<typeof buildClinic>;

/**
 * Details for a specific branch (e.g. the one a booking was made at), independent of the toggle.
 * Without a language it is English (the reception dashboard uses it that way).
 */
export const clinicFor = (id: BranchId, lang: Lang = 'en'): Clinic => buildClinic(id, lang);

interface BranchContextValue {
  clinic: Clinic;
  branchId: BranchId;
  setBranch: (id: BranchId) => void;
}

const BranchContext = createContext<BranchContextValue | null>(null);

const readStoredBranch = (): BranchId => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'kidwai' ? 'kidwai' : 'yashoda';
  } catch {
    return 'yashoda';
  }
};

export const BranchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [branchId, setBranchId] = useState<BranchId>(readStoredBranch);
  const { t, lang } = useLang();

  const value = useMemo(
    () => ({ clinic: buildClinic(branchId, lang), branchId, setBranch: setBranchId }),
    [branchId, lang]
  );

  // Remember the choice and keep the tab title in sync (in the visitor's language)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, branchId);
    } catch {
      // Storage unavailable (private mode) - the toggle still works for this visit
    }
    const c = buildClinic(branchId, lang);
    document.title = t('meta.title', { doctor: c.doctor.name, clinic: c.name, area: c.area });
  }, [branchId, lang, t]);

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
};

export const useBranch = () => {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error('useBranch must be used inside BranchProvider');
  return ctx;
};

/** Current branch's details (in the current language) merged with the shared clinic info */
export const useClinic = () => useBranch().clinic;

/** Like useBranch, but returns null outside BranchProvider (e.g. the reception dashboard) */
export const useOptionalBranch = () => useContext(BranchContext);
