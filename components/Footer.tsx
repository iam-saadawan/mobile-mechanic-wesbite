import { Wrench } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 py-10 px-6 bg-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
        <a href="#" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
            <Wrench className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-slate-800 font-bold">Mobile<span className="text-sky-500">Mech</span></span>
        </a>

        <p className="text-slate-400 text-sm text-center">
          © {new Date().getFullYear()} MobileMech · Professional mobile mechanic service
        </p>

        <div className="flex gap-6 text-sm">
          <a href="#services"    className="text-slate-500 hover:text-sky-500 transition-colors font-medium">Services</a>
          <a href="#booking"     className="text-slate-500 hover:text-sky-500 transition-colors font-medium">Book Now</a>
          <a href="#contact"     className="text-slate-500 hover:text-sky-500 transition-colors font-medium">Contact</a>
        </div>
      </div>
    </footer>
  );
}
