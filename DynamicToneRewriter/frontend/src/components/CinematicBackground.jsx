import React, { useMemo } from "react";

const CinematicBackground = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 6,
        duration: 2 + Math.random() * 5,
        opacity: 0.25 + Math.random() * 0.65,
      })),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#02030a] pointer-events-none">
      {/* Deep space base */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_800px_at_15%_-10%,rgba(56,189,248,0.20),transparent_60%),radial-gradient(1100px_750px_at_85%_110%,rgba(168,85,247,0.18),transparent_60%),radial-gradient(900px_650px_at_50%_45%,rgba(244,63,94,0.10),transparent_60%)]" />

      {/* Aurora blobs */}
      <div className="absolute -inset-16 blur-3xl opacity-25 bg-[radial-gradient(circle_at_30%_30%,rgba(34,211,238,0.55),transparent_65%)] animate-[auroraOne_22s_ease-in-out_infinite_alternate]" />
      <div className="absolute -inset-16 blur-3xl opacity-20 bg-[radial-gradient(circle_at_70%_60%,rgba(217,70,239,0.50),transparent_65%)] animate-[auroraTwo_26s_ease-in-out_infinite_alternate]" />
      <div className="absolute -inset-16 blur-3xl opacity-15 bg-[radial-gradient(circle_at_50%_80%,rgba(59,130,246,0.55),transparent_65%)] animate-[auroraThree_30s_ease-in-out_infinite_alternate]" />

      {/* Starfield */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full bg-white animate-[twinkle_var(--tw-dur)_ease-in-out_infinite]"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: `${star.delay}s`,
              "--tw-dur": `${star.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Perspective grid */}
      <div className="absolute inset-0 opacity-[0.14] bg-[linear-gradient(rgba(148,163,184,0.28)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.28)_1px,transparent_1px)] bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]" />

      {/* Scanlines */}
      <div className="absolute inset-0 opacity-[0.05] bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.14)_0px,rgba(255,255,255,0.14)_1px,transparent_1px,transparent_4px)]" />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(0,0,0,0.62)_100%)]" />
    </div>
  );
};

export default CinematicBackground;
