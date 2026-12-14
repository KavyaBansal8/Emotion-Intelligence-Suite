import React from 'react';
import { Twitter, Facebook, Instagram, Linkedin, Mail, Phone, MapPin, ArrowUpCircle } from 'lucide-react';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="footer" className="w-full bg-black/60 text-slate-300 backdrop-blur-xl border-t border-white/10">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} Company Name. All rights reserved.
        </p>
        <div className="flex space-x-4">
          <Twitter className="w-5 h-5 hover:text-blue-400 cursor-pointer transition-colors" />
          <Facebook className="w-5 h-5 hover:text-blue-600 cursor-pointer transition-colors" />
          <Instagram className="w-5 h-5 hover:text-pink-500 cursor-pointer transition-colors" />
          <Linkedin className="w-5 h-5 hover:text-blue-500 cursor-pointer transition-colors" />
        </div>
        <div className="flex space-x-4">
          <span className="text-sm hover:text-white cursor-pointer">Privacy Policy</span>
          <span className="text-sm hover:text-white cursor-pointer">Terms of Service</span>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 neon-btn bg-white/10 border border-white/20 p-2 rounded-full backdrop-blur-md"
        aria-label="Scroll to top"
      >
        <ArrowUpCircle className="w-6 h-6 text-white" />
      </button>
    </footer>
  );
};

export default Footer;
