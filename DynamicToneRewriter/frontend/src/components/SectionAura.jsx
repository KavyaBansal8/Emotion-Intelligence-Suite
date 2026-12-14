import React from "react";

const VARIANTS = {
  red: [
    "bg-[radial-gradient(900px_620px_at_18%_18%,rgba(239,68,68,0.38),transparent_62%)]",
    "bg-[radial-gradient(820px_620px_at_82%_82%,rgba(249,115,22,0.30),transparent_62%)]",
  ],
  amber: [
    "bg-[radial-gradient(900px_620px_at_20%_20%,rgba(250,204,21,0.34),transparent_62%)]",
    "bg-[radial-gradient(820px_620px_at_80%_80%,rgba(244,114,182,0.26),transparent_62%)]",
  ],
  cyan: [
    "bg-[radial-gradient(900px_620px_at_18%_18%,rgba(34,211,238,0.36),transparent_62%)]",
    "bg-[radial-gradient(820px_620px_at_82%_82%,rgba(59,130,246,0.30),transparent_62%)]",
  ],
  purple: [
    "bg-[radial-gradient(900px_620px_at_20%_20%,rgba(168,85,247,0.38),transparent_62%)]",
    "bg-[radial-gradient(820px_620px_at_80%_80%,rgba(217,70,239,0.28),transparent_62%)]",
  ],
};

const SectionAura = ({ variant = "cyan" }) => {
  const [first, second] = VARIANTS[variant] || VARIANTS.cyan;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className={`absolute -inset-12 blur-3xl opacity-60 ${first} animate-[auroraOne_26s_ease-in-out_infinite_alternate]`} />
      <div className={`absolute -inset-12 blur-3xl opacity-50 ${second} animate-[auroraTwo_30s_ease-in-out_infinite_alternate]`} />
    </div>
  );
};

export default SectionAura;
