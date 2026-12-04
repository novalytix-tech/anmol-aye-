import React, { useRef } from 'react';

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
  /** Show the ticking second hand (off for the faded placeholder face) */
  ticking?: boolean;
  className?: string;
}

/**
 * Analogue face showing the chosen APPOINTMENT time (not the current time). The hour and minute hands
 * glide to each newly chosen slot; a thin second hand ticks around as a quiet "live" detail.
 * Reduced motion: hands jump straight to the new time and the second hand is hidden (index.css).
 */
export const AnalogClock: React.FC<AnalogClockProps> = ({ time, ticking = true, className = '' }) => {
  const target = clockAngles(time);
  const hourAngle = useShortestAngle(target.hour);
  const minuteAngle = useShortestAngle(target.minute);
  const hand = (deg: number): React.CSSProperties => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '50px 50px',
    transformBox: 'view-box',
  });

  return (
    <svg viewBox="0 0 100 100" className={`analog-clock ${className}`} aria-hidden="true" focusable="false">
      {/* Face */}
      <circle cx="50" cy="50" r="47" fill="#FFFFFF" stroke="#0866E9" strokeWidth="3.5" />
      <circle cx="50" cy="50" r="42.5" fill="none" stroke="#D7E4F5" strokeWidth="1" />
      {/* Hour markers: long at 12, 3, 6 and 9 */}
      {Array.from({ length: 12 }, (_, i) => {
        const major = i % 3 === 0;
        return (
          <line
            key={i}
            x1="50"
            y1={major ? 9.5 : 10.5}
            x2="50"
            y2={major ? 17 : 14.5}
            stroke={major ? '#102B60' : '#7F93B2'}
            strokeWidth={major ? 3 : 1.8}
            strokeLinecap="round"
            transform={`rotate(${i * 30} 50 50)`}
          />
        );
      })}
      {/* Hour hand */}
      <g className="analog-clock-hand" style={hand(hourAngle)}>
        <line x1="50" y1="54" x2="50" y2="29" stroke="#102B60" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* Minute hand */}
      <g className="analog-clock-hand" style={hand(minuteAngle)}>
        <line x1="50" y1="56" x2="50" y2="17" stroke="#0866E9" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      {/* Ticking second hand (decorative) */}
      {ticking && (
        <g className="analog-clock-seconds">
          <line x1="50" y1="58" x2="50" y2="15" stroke="#E0A100" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}
      {/* Centre pivot */}
      <circle cx="50" cy="50" r="4.2" fill="#102B60" />
      <circle cx="50" cy="50" r="1.8" fill="#FFD23F" />
    </svg>
  );
};
