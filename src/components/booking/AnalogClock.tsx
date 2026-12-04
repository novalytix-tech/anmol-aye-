import React, { useId, useRef } from 'react';

/** Minute hand: minute × 6°. Hour hand: (hour mod 12 + minute / 60) × 30°. 0° = 12 o'clock. */
export const clockAngles = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  const hour = Number.isFinite(h) ? h : 0;
  const minute = Number.isFinite(m) ? m : 0;
  return { hour: ((hour % 12) + minute / 60) * 30, minute: minute * 6 };
};

/**
 * Turns a hand the short way round: from the angle it shows now to the new one, by at most 180°.
 * Kept per hand across renders, so 11:50 -> 12:00 moves forward 60° instead of spinning back 300°.
 */
const useShortestAngle = (target: number) => {
  const shown = useRef(target);
  const current = shown.current;
  const delta = ((((target - current) % 360) + 540) % 360) - 180;
  shown.current = current + delta;
  return shown.current;
};

interface AnalogClockProps {
  /** The appointment's starting time, "HH:mm" (24-hour), e.g. "17:20" */
  time: string;
  /** Show the ticking second hand (off for the calm placeholder face) */
  ticking?: boolean;
  /** A real appointment time has been chosen: warm glow and one gold pulse */
  selected?: boolean;
  className?: string;
}

/** Point on the dial: angle in degrees from 12 o'clock, radius from the centre (50, 50) */
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) };
};

/**
 * Analogue face showing the chosen APPOINTMENT time (not the current time). The hour and minute hands
 * glide the short way to each newly chosen slot; a fine gold second hand ticks as a quiet "live" detail.
 * Warm champagne face: ivory dial, gold ring, navy hour hand, deep-gold minute hand, champagne second hand.
 * Selected: a soft gold glow and one gold pulse per newly chosen time.
 * Reduced motion: hands jump straight to the new time; second hand and pulse are hidden (index.css).
 */
export const AnalogClock: React.FC<AnalogClockProps> = ({ time, ticking = true, selected = false, className = '' }) => {
  const target = clockAngles(time);
  const hourAngle = useShortestAngle(target.hour);
  const minuteAngle = useShortestAngle(target.minute);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const hand = (deg: number): React.CSSProperties => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '50px 50px',
    transformBox: 'view-box',
  });

  return (
    <svg
      viewBox="0 0 100 100"
      className={`analog-clock ${selected ? 'analog-clock--selected' : ''} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-face`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#FFFEFA" />
          <stop offset="76%" stopColor="#FCF6EA" />
          <stop offset="100%" stopColor="#F5EAD3" />
        </radialGradient>
        <linearGradient id={`${uid}-ring`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDD08F" />
          <stop offset="55%" stopColor="#D9A441" />
          <stop offset="100%" stopColor="#B07D1E" />
        </linearGradient>
        <filter id={`${uid}-hand`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0.8" stdDeviation="0.7" floodColor="#5A3D0C" floodOpacity="0.26" />
        </filter>
      </defs>

      {/* Bezel, champagne hairline, dial */}
      <circle cx="50" cy="50" r="47.5" fill="#FFFDF8" />
      <circle cx="50" cy="50" r="46" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3" className="analog-clock-ring" />
      <circle cx="50" cy="50" r="43.2" fill="none" stroke="#C8912C" strokeOpacity="0.55" strokeWidth="0.6" />
      <circle cx="50" cy="50" r="42.6" fill={`url(#${uid}-face)`} />
      {/* Subtle inner dial */}
      <circle cx="50" cy="50" r="27" fill="none" stroke="#EADCBC" strokeWidth="0.6" />

      {/* One soft green pulse each time a new time is chosen (key restarts it) */}
      {selected && (
        <circle
          key={time}
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="#D9A441"
          strokeWidth="2"
          className="analog-clock-pulse"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      )}

      {/* Minute ticks */}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const a = polar(i * 6, 41.2);
        const b = polar(i * 6, 39.4);
        return <line key={`m${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#D3C29C" strokeWidth="0.55" strokeLinecap="round" />;
      })}
      {/* Twelve hour markers: longer and darker at 12, 3, 6 and 9 */}
      {Array.from({ length: 12 }, (_, i) => {
        const major = i % 3 === 0;
        return (
          <line
            key={`h${i}`}
            x1="50"
            y1={major ? 8.6 : 9.2}
            x2="50"
            y2={major ? 16.4 : 14.2}
            stroke={major ? '#102B60' : '#3A4D6B'}
            strokeWidth={major ? 2.8 : 1.6}
            strokeLinecap="round"
            transform={`rotate(${i * 30} 50 50)`}
          />
        );
      })}

      <g filter={`url(#${uid}-hand)`}>
        {/* Hour hand (navy, tapered) */}
        <g className="analog-clock-hand" style={hand(hourAngle)}>
          <path d="M48 55.5 L49.1 28.5 Q50 26.6 50.9 28.5 L52 55.5 Q50 57 48 55.5 Z" fill="#102B60" />
        </g>
        {/* Minute hand (deep gold, slimmer and longer) */}
        <g className="analog-clock-hand" style={hand(minuteAngle)}>
          <path d="M48.8 57 L49.4 15.5 Q50 14 50.6 15.5 L51.2 57 Q50 58.2 48.8 57 Z" fill="#9A6B12" />
        </g>
        {/* Delicate champagne second hand with counterweight (decorative) */}
        {ticking && (
          <g className="analog-clock-seconds">
            <line x1="50" y1="61" x2="50" y2="12.5" stroke="#D9A441" strokeWidth="0.9" strokeLinecap="round" />
            <circle cx="50" cy="59" r="1.7" fill="#D9A441" />
          </g>
        )}
      </g>

      {/* Centre pivot */}
      <circle cx="50" cy="50" r="3.8" fill="#102B60" />
      <circle cx="50" cy="50" r="1.9" fill="#D9A441" />
    </svg>
  );
};
