"use client";

import type { VoiceState } from "@/types";

interface WaveformProps {
  amplitudes: number[];
  state: VoiceState;
}

export function Waveform({ amplitudes, state }: WaveformProps) {
  const barWidth = 3;
  const gap = 2.5;
  const maxHeight = 64;
  const width = amplitudes.length * (barWidth + gap);

  const getColor = (i: number) => {
    const progress = i / amplitudes.length;
    switch (state) {
      case "speaking":
        // Gradient across bars: sage to mint
        return `rgba(${74 + Math.round(progress * 83)}, ${124 + Math.round(progress * 87)}, ${89 + Math.round(progress * 81)}, ${0.7 + amplitudes[i] * 0.3})`;
      case "listening":
        return `rgba(107, 158, 120, ${0.2 + amplitudes[i] * 0.4})`;
      case "processing":
        return `rgba(196, 166, 106, ${0.3 + amplitudes[i] * 0.4})`;
      default:
        return `rgba(107, 158, 120, ${0.06 + amplitudes[i] * 0.1})`;
    }
  };

  return (
    <div className="relative">
      {/* Glow effect behind waveform */}
      {(state === "speaking" || state === "listening") && (
        <div
          className="absolute inset-0 -inset-x-8 blur-2xl transition-opacity duration-600"
          style={{
            background: "radial-gradient(ellipse, rgba(107, 158, 120, 0.1) 0%, transparent 70%)",
            opacity: state === "speaking" ? 1 : 0.4,
          }}
        />
      )}
      <svg
        width={width}
        height={maxHeight}
        viewBox={`0 0 ${width} ${maxHeight}`}
        className="relative z-10"
      >
        {amplitudes.map((amp, i) => {
          const height = Math.max(2, amp * maxHeight);
          const y = (maxHeight - height) / 2;
          return (
            <rect
              key={i}
              x={i * (barWidth + gap)}
              y={y}
              width={barWidth}
              height={height}
              rx={1.5}
              fill={getColor(i)}
              style={{ transition: "all 80ms ease-out" }}
            />
          );
        })}
      </svg>
    </div>
  );
}
