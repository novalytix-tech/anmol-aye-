import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BRANCHES, BranchId, CLINIC_INFO } from '../data/clinicData';

const STORAGE_KEY = 'clinic-branch';

const buildClinic = (id: BranchId) => ({ ...CLINIC_INFO, ...BRANCHES[id] });

type Clinic = ReturnType<typeof buildClinic>;

/** Details for a specific branch (e.g. the one a booking was made at), independent of the toggle */
export const clinicFor = (id: BranchId): Clinic => buildClinic(id);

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

  const value = useMemo(
    () => ({ clinic: buildClinic(branchId), branchId, setBranch: setBranchId }),
    [branchId]
  );

  // Remember the choice and keep the tab title in sync
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, branchId);
    } catch {
      // Storage unavailable (private mode) - the toggle still works for this visit
    }
    const { name, area } = BRANCHES[branchId];
    document.title = `${CLINIC_INFO.doctor.name} | Eye Surgeon | ${name}, ${area}, Kanpur`;
  }, [branchId]);

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
};

export const useBranch = () => {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error('useBranch must be used inside BranchProvider');
  return ctx;
};

/** Current branch's details merged with the shared clinic info */
export const useClinic = () => useBranch().clinic;

/** Like useBranch, but returns null outside BranchProvider (e.g. the reception dashboard) */
export const useOptionalBranch = () => useContext(BranchContext);
