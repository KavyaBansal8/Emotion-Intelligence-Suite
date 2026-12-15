import React, { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import EnhancerModel from "./EnhancerModel"; // Import the EnhancerModel component
import useInView from "../hooks/useInView";
import SectionAura from "./SectionAura";
import { useAuth } from "../AuthContext";
import ModalPortal from "./ModalPortal";

const Model = ({ isHovered, isClicked }) => {
  const { scene } = useGLTF("/hug_sculpture_photoscan.glb");
  const modelRef = useRef();
  const radius = -0.3;
  const speed = 0.6;

  useFrame(({ clock }) => {
    if (modelRef.current) {
      const angle = clock.getElapsedTime() * speed;
      modelRef.current.position.x = Math.sin(angle) * radius;
      modelRef.current.position.z = Math.cos(angle) * radius;
      modelRef.current.rotation.y = -angle;
    }
  });

  return <primitive ref={modelRef} object={scene} scale={3} />;
};

const MoodEnhancer = () => {
  const { tryUseFeature, openAuthModal } = useAuth();
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [canvasRef, canvasInView] = useInView();

  const handleCloseFullScreen = () => {
    setIsFullScreen(false);
  };

  const handleOpenEnhancer = () => {
    if (!tryUseFeature()) {
      openAuthModal();
      return;
    }
    setIsFullScreen(true);
  };

  return (
    <div
      id="mood-enhancer"
      className="relative w-screen h-screen bg-black/30 backdrop-blur-[1px]"
    >
      <SectionAura variant="cyan" />
      {/* 3D Canvas */}
      <div ref={canvasRef} className="absolute inset-0">
        {canvasInView && (
          <Canvas camera={{ position: [-3, 2, 12], fov: 90 }}>
            <ambientLight intensity={1} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
            <Model isHovered={isHovered} isClicked={isClicked} />
            <EffectComposer>
              <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.3} intensity={1.5} />
            </EffectComposer>
          </Canvas>
        )}
      </div>

      {/* Centered Text Container */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <motion.div
          className="flex flex-col items-center space-y-6 pointer-events-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <h2
            className="text-5xl font-extrabold futuristic-text-cyan cursor-pointer drop-shadow-[0_0_25px_rgba(34,211,238,0.35)]"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => {
              setIsClicked(true);
              setTimeout(() => setIsClicked(false), 300);
            }}
          >
            Mood Enhancer
          </h2>
          <p className="text-lg text-slate-200/90">I've got you!</p>
          <button
            onClick={handleOpenEnhancer}
            className="neon-btn bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-full text-lg font-bold"
          >
            I've got you!!
          </button>
        </motion.div>
      </div>

      {/* EnhancerModel */}
      <AnimatePresence>
        {isFullScreen && (
          <motion.div
            key="enhancer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="w-full h-full"
          >
            <ModalPortal>
              <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex items-center justify-center bg-black/80">
                <EnhancerModel onClose={handleCloseFullScreen} />
              </div>
            </ModalPortal>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MoodEnhancer;
