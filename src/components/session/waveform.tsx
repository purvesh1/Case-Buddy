"use client";

import type { VoiceState } from "@/types";

interface WaveformProps {
  amplitudes: number[];
  state: VoiceState;
}

export function Waveform({ amplitudes, state }: WaveformProps) {
  const barWidth = 2.5;
  const gap = 2;
  const maxHeight = 72;
  const width = amplitudes.length * (barWidth + gap);
  const centerY = maxHeight / 2;

  // Color is purely state-driven, opacity is amplitude-driven
  const getBarStyle = (i: number, amp: number) => {
    const height = Math.max(1.5, amp * maxHeight * 0.9);

    // Sage for active states, muted for idle
    let fill: string;
    switch (state) {
      case "speaking": {
        // Gradient from sage to mint across bars, amplitude drives opacity
        const progress = i / amplitudes.length;
        const r = 74 + Math.round(progress * 83);
        const g = 124 + Math.round(progress * 87);
        const b = 89 + Math.round(progress * 81);
        fill = `rgba(${r}, ${g}, ${b}, ${0.5 + amp * 0.5})`;
        break;
      }
      case "listening":
        fill = `rgba(107, 158, 120, ${0.15 + amp * 0.6})`;
        break;
      case "processing":
        fill = `rgba(196, 166, 106, ${0.2 + amp * 0.5})`;
        break;
      default:
        fill = `rgba(107, 158, 120, ${0.05 + amp * 0.08})`;
        break;
    }

    return { height, fill };
  };

  return (
    <svg
      width={width}
      height={maxHeight}
      viewBox={`0 0 ${width} ${maxHeight}`}
      className="block"
      aria-hidden="true"
    >
      {amplitudes.map((amp, i) => {
        const { height, fill } = getBarStyle(i, amp);
        // Mirror from center — each bar grows symmetrically up and down
        const y = centerY - height / 2;
        return (
          <rect
            key={i}
            x={i * (barWidth + gap)}
            y={y}
            width={barWidth}
            height={height}
            rx={barWidth / 2}
            fill={fill}
            style={{ transition: "all 60ms linear" }}
          />
        );
      })}
    </svg>
  );
}
