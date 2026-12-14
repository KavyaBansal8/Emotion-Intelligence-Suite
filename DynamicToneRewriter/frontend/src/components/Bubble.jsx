import React, { useState, useEffect } from "react";
import { motion, useSpring } from "framer-motion";

const Bubble = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const x = useSpring(position.x, { stiffness: 120, damping: 18, mass: 0.4 });
  const y = useSpring(position.y, { stiffness: 120, damping: 18, mass: 0.4 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <>
      <motion.div
        className="fixed left-0 top-0 z-50 pointer-events-none w-10 h-10 -ml-5 -mt-5 rounded-full border border-cyan-300/50"
        style={{ x, y }}
      />
      <motion.div
        className="fixed left-0 top-0 z-50 pointer-events-none w-3 h-3 -ml-[6px] -mt-[6px] rounded-full bg-cyan-200 shadow-[0_0_18px_#22d3ee,0_0_42px_rgba(34,211,238,0.8)] mix-blend-screen"
        style={{ x, y }}
      />
    </>
  );
};

export default Bubble;
