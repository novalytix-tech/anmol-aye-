/** What the booking form still needs, in screen order (drives the progress header and the Confirm button) */
export type Need = 'date' | 'time' | 'name' | 'mobile' | 'consent';
export type TrackKey = 'clinic' | 'date' | 'time' | 'name' | 'mobile';

export interface ProgressInput {
  date: string;
  time: string;
  nameOk: boolean;
  phoneOk: boolean;
  consent: boolean;
  submitted: boolean;
}

/** The five things a booking needs, as they really are now (a clinic is always chosen) */
export const bookingTrack = (p: ProgressInput): { key: TrackKey; done: boolean }[] => [
  { key: 'clinic', done: true },
  { key: 'date', done: !!p.date },
  { key: 'time', done: !!p.time },
  { key: 'name', done: p.nameOk },
  { key: 'mobile', done: p.phoneOk },
];

/** 20% per completed item; 100% once the backend has confirmed */
export const bookingProgress = (p: ProgressInput) => (p.submitted ? 100 : bookingTrack(p).filter(x => x.done).length * 20);

/** The first thing still missing, or null when the booking can be sent */
export const nextNeed = (p: ProgressInput): Need | null =>
  !p.date ? 'date' : !p.time ? 'time' : !p.nameOk ? 'name' : !p.phoneOk ? 'mobile' : !p.consent ? 'consent' : null;
