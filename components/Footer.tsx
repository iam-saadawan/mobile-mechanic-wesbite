'use client';

import { Wrench } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
            <Wrench className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold">Mobile<span className="text-orange-500">Mech</span></span>
        </div>

        <p className="text-white/20 text-sm text-center">
          © {new Date().getFullYear()} MobileMech. Professional mobile mechanic services.
        </p>

        <div className="flex gap-6 text-sm text-white/30">
          <a href="#services" className="hover:text-orange-400 transition-colors">Services</a>
          <a href="#booking" className="hover:text-orange-400 transition-colors">Book Now</a>
          <a href="#contact" className="hover:text-orange-400 transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}
