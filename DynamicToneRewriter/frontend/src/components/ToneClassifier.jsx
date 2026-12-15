import React, { Suspense, useState } from "react";
import { useAuth } from "../AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import FaceModel from "../components/FaceModel";
import ClassifierModel from "../components/ClassifierModel";
import SectionAura from "./SectionAura";
import ModalPortal from "./ModalPortal";

const ToneClassifier = () => {
  const { tryUseFeature, openAuthModal } = useAuth();
  const [showClassifier, setShowClassifier] = useState(false);

  const handleButtonClick = () => {
    if (!tryUseFeature()) {
      openAuthModal();
      return;
    }
    setShowClassifier(true);
  };

  const handleCloseClassifier = () => {
    setShowClassifier(false);
  };

  return (
    <div
      id="tone-classifier"
      className="h-screen w-screen flex items-center justify-center relative overflow-hidden bg-black/30 backdrop-blur-[1px]"
    >
      <SectionAura variant="red" />
      <AnimatePresence mode="wait">
        {!showClassifier ? (
          <motion.div 
            key="main-content"
            className="w-full h-full flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* 3D Face Model on the Left */}
            <div className="w-1/2 h-full flex items-center justify-center">
              <Suspense fallback={null}>
                <FaceModel />
              </Suspense>
            </div>

            {/* Content on the Right */}
            <div className="w-1/2 flex items-center justify-center">
              <div className="glass-panel text-center p-10 max-w-2xl rounded-3xl">
                <h2 className="text-5xl font-extrabold mb-6 futuristic-text-red drop-shadow-[0_0_25px_rgba(244,63,94,0.35)]">
                  Discover Your Tone
                </h2>
                <p className="text-lg mb-6 text-slate-200/90">
                  Analyze and classify your writing tone with advanced AI. Understand your
                  emotions and improve communication effortlessly.
                </p>
                <motion.button
                  className="neon-btn bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 text-white px-8 py-3 rounded-full text-lg font-semibold"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleButtonClick}
                >
                  Know about your tone!
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="classifier-model"
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ModalPortal>
              <div className="fixed inset-x-0 bottom-0 top-16 z-40">
                <ClassifierModel onClose={handleCloseClassifier} />
              </div>
            </ModalPortal>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ToneClassifier;
