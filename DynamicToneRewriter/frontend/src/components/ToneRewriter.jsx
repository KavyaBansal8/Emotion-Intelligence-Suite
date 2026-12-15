import React, { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import TryNowComponent from "./TryNowComponent"; // New component to open in fullscreen
import useInView from "../hooks/useInView";
import SectionAura from "./SectionAura";
import { useAuth } from "../AuthContext";
import ModalPortal from "./ModalPortal";

const Model = () => {
  const { scene } = useGLTF("/smile.glb"); // Replace with your actual model path
  const modelRef = useRef();

  useFrame(() => {
    if (modelRef.current) {
      modelRef.current.rotation.y += 0.01; // Adjust rotation speed as needed
    }
  });

  return <primitive ref={modelRef} object={scene} scale={0.8} />;
};

const ToneRewriter = () => {
  const { tryUseFeature, openAuthModal } = useAuth();
  const [showTryNow, setShowTryNow] = useState(false);
  const [canvasRef, canvasInView] = useInView();

  const handleTryNow = () => {
    if (!tryUseFeature()) {
      openAuthModal();
      return;
    }
    setShowTryNow(true);
  };

  return (
    <div id="tone-rewriter" className="h-screen w-screen flex items-center justify-between relative overflow-hidden bg-black/30 backdrop-blur-[1px]">
      <SectionAura variant="amber" />
      {/* Zoom-in Effect for Try Now Component */}
      <AnimatePresence>
        {showTryNow && (
          <motion.div
            key="try-now-overlay"
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ModalPortal>
              <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex items-center justify-center bg-black/60">
                <TryNowComponent onClose={() => setShowTryNow(false)} />
              </div>
            </ModalPortal>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti Background */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute bg-white rounded-full shadow-md"
            style={{
              width: `${Math.random() * 10 + 5}px`,
              height: `${Math.random() * 10 + 5}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              transform: `rotate(${Math.random() * 360}deg)`,
              opacity: Math.random(),
            }}
          ></div>
        ))}
      </div>

      {/* Left Section - 3D Styled Text */}
      <motion.div
        className="w-1/2 pl-20 text-left relative z-10"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.h2
          className="text-6xl font-extrabold futuristic-text-amber"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8 }}
          style={{
            textShadow: "0 0 30px rgba(250,204,21,0.35)",
          }}
        >
          Tone Rewriter
        </motion.h2>
        <p className="text-lg text-slate-200/90 mt-4">
          Learn the art of expressing your thoughts.
        </p>
        <button
          onClick={handleTryNow}
          className="neon-btn mt-6 bg-gradient-to-r from-yellow-400 to-amber-500 text-black px-6 py-3 rounded-full text-lg font-bold"
        >
          Try Now
        </button>
      </motion.div>

      {/* Right Section - 3D Model */}
      <div ref={canvasRef} className="w-1/2 h-full flex justify-center items-center relative z-10">
        {canvasInView && (
          <Canvas camera={{ position: [7, 5, 3] }}>
            <ambientLight intensity={0.5} />
            <Environment preset="sunset" />
            <OrbitControls enableZoom={false} />
            <Model />
          </Canvas>
        )}
      </div>
    </div>
  );
};

export default ToneRewriter;
