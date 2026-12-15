import React, { useState, useEffect } from "react";
import { Link } from "react-scroll";
import { useAuth } from "../AuthContext";

const tabThemes = {
  "tone-classifier": "bg-red-600",
  "tone-rewriter": "bg-yellow-500",
  "mood-enhancer": "bg-cyan-500",
  "grammar-check": "bg-purple-500",
  "about": "bg-sky-500",
  "footer": "bg-blue-900"
};

const tabAccentColors = {
  "tone-classifier": "#dc2626",
  "tone-rewriter": "#eab308",
  "mood-enhancer": "#06b6d4",
  "grammar-check": "#a855f7",
  "about": "#38bdf8",
  "footer": "#2563eb"
};

const tabLabels = {
  "tone-classifier": "Tone Classifier",
  "tone-rewriter": "Tone Rewriter",
  "mood-enhancer": "Mood Enhancer",
  "grammar-check": "Grammar Check",
  "about": "About",
  footer: "Info"
};

const Navbar = () => {
  const { openAuthModal, user, logOut } = useAuth();
  const [activeTab, setActiveTab] = useState("tone-classifier");

  useEffect(() => {
    const handleScroll = () => {
      // The footer is much shorter than the other (full-height) sections, so the
      // "most visible section" logic below never picks it. Treat reaching the
      // bottom of the page as being on the footer.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) {
        if (activeTab !== "footer") setActiveTab("footer");
        return;
      }

      // Get all sections
      const sections = Object.keys(tabThemes).map(id => {
        const element = document.getElementById(id);
        if (!element) return { id, top: 0, bottom: 0 };
        
        const rect = element.getBoundingClientRect();
        return {
          id,
          top: rect.top,
          bottom: rect.bottom
        };
      });

      // Find the section that is currently most visible in the viewport
      const viewportHeight = window.innerHeight;
      let maxVisibleSection = null;
      let maxVisibleArea = 0;

      sections.forEach(section => {
        // Calculate how much of the section is visible
        const visibleTop = Math.max(0, section.top);
        const visibleBottom = Math.min(viewportHeight, section.bottom);
        const visibleArea = Math.max(0, visibleBottom - visibleTop);

        if (visibleArea > maxVisibleArea) {
          maxVisibleArea = visibleArea;
          maxVisibleSection = section.id;
        }
      });

      if (maxVisibleSection && maxVisibleSection !== activeTab) {
        setActiveTab(maxVisibleSection);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab]);

  return (
    <nav
      className="fixed top-0 left-0 w-full text-white flex justify-between items-center px-6 py-4 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl"
      style={{ boxShadow: `0 1px 0 ${tabAccentColors[activeTab]}55, 0 18px 50px rgba(0,0,0,0.45)` }}
    >
      {/* Logo */}
      <div className="flex items-center space-x-3">
        <img
          src="/logo.png"
          alt="Emotion Intelligence Suite"
          className="h-10 w-10 rounded-xl object-cover border border-white/25 shadow-[0_0_22px_rgba(34,211,238,0.35)]"
        />
        <span className="text-xl font-bold futuristic-text tracking-wide">Emotion Intelligence Suite</span>
      </div>

      {/* Navigation Links */}
      <div className="space-x-6 hidden md:flex">
        {Object.keys(tabThemes).map((tab) => (
          <Link
            key={tab}
            to={tab}
            smooth={true}
            duration={500}
            style={{ "--tab-glow": tabAccentColors[tab] }}
            className={`select-none cursor-pointer px-3 py-2 rounded-lg transition-all ${activeTab === tab ? "nav-tab-active bg-white text-black" : "hover:text-gray-300"}`}
            onClick={() => setActiveTab(tab)}
          >
            {tabLabels[tab] || tab.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </Link>
        ))}
      </div>

      {/* Sign In / Sign Up Button */}
      {user ? (
        <div className="flex items-center space-x-3">
          <span className="text-sm hidden md:inline">{user.email}</span>
          <button onClick={logOut} className="neon-btn bg-white/10 border border-white/20 text-white px-4 py-2 rounded-full backdrop-blur-md">
            Sign Out
          </button>
        </div>
      ) : (
        <button onClick={openAuthModal} className="neon-btn bg-white/10 border border-white/20 text-white px-4 py-2 rounded-full backdrop-blur-md">
          Sign In / Sign Up
        </button>
      )}
    </nav>
  );
};

export default Navbar;
