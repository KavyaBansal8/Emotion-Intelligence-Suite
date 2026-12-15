import React from "react";
import "tailwindcss/tailwind.css";
import { AuthProvider } from "./AuthContext";
import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import ToneClassifier from "./components/ToneClassifier";
import ToneRewriter from "./components/ToneRewriter";
import MoodEnhancer from "./components/MoodEnhancer";
import GrammarCheck from "./components/Grammarcheck";
import About from "./components/About";
import Footer from "./components/Footer";
import Bubble from "./components/Bubble";
import CinematicBackground from "./components/CinematicBackground";


const App = () => {
  return (
    <AuthProvider>
      <CinematicBackground />
      <Bubble/>
      <Navbar />
      <AuthModal />
      <ToneClassifier />
      <ToneRewriter />
      <MoodEnhancer />
      <GrammarCheck />
      <About />
      <Footer />
    </AuthProvider>
  );
};

export default App;
