import React, { memo } from "react";
import { motion } from "motion/react";

/**
 * BackgroundParticles
 * Pure-CSS ambient floating dots — avoids 32 individual Framer Motion instances.
 * Uses @keyframes defined inline so they work without a global stylesheet addition.
 * Each particle has a unique animation duration / delay via inline style.
 */

interface ParticleDef {
  id: number;
  left: number;   // vw
  top: number;    // vh (start position)
  size: number;   // px
  duration: number; // s
  delay: number;  // s (negative for pre-scatter)
  opacity: number;
  color: string;
}

// Generate stable particle definitions once (module-level, not inside the component)
const PARTICLES: ParticleDef[] = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  size: (i % 3) + 2,            // 2, 3, or 4 px
  duration: 30 + (i % 5) * 6,  // 30–54s
  delay: -(i * 3.1),            // pre-scattered start
  opacity: 0.06 + (i % 4) * 0.04, // 0.06–0.18
  color: i % 2 === 0 ? "rgba(34,197,94,0.3)" : "rgba(20,184,166,0.3)",
}));

const BackgroundParticles = memo(function BackgroundParticles() {
  return (
    <>
      {/* Keyframes injected once as a style tag */}
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0) translateX(0); opacity: var(--p-opacity); }
          50%  { transform: translateY(-50vh) translateX(4px); }
          100% { transform: translateY(-105vh) translateX(-2px); opacity: 0; }
        }
      `}</style>

      <div
        id="ambient-particles"
        className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
        aria-hidden="true"
      >
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            id={`particle-${p.id}`}
            style={{
              position: "absolute",
              left: `${p.left}vw`,
              top: `${p.top}vh`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: "50%",
              backgroundColor: p.color,
              opacity: p.opacity,
              // CSS custom property for opacity keyframe
              ["--p-opacity" as string]: p.opacity,
              animation: `floatUp ${p.duration}s ${p.delay}s infinite linear`,
              willChange: "transform",
            }}
          />
        ))}
      </div>
    </>
  );
});

export default BackgroundParticles;
