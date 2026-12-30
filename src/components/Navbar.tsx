import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

const NAV_ITEMS = [
  { label: 'Architecture', href: '#architecture' },
  { label: 'Projects', href: '#projects' },
  { label: 'Showcase', href: '#showcase' },
  { label: 'Stack', href: '#stack' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [istTime, setIstTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(formatted);
      } catch {
        setIstTime('');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#070a0f]/82 backdrop-blur-xl border-b border-white/[0.1] shadow-lg shadow-black/25'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <a
          href="#top"
          aria-label="Sahil Bhandari (Sahil12524) — Back to top"
          className="flex items-center gap-2.5 group"
        >
          <span
            aria-hidden="true"
            className="h-8 w-8 rounded-xl glass flex items-center justify-center font-mono text-xs font-semibold text-[#f59e0b] group-hover:border-[#f59e0b]/55 transition-colors"
          >
            &gt;_
          </span>
          <span className="font-mono text-sm font-medium text-[#f0f4f8] tracking-tight">
            {PROFILE.domain}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full glass">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[12.5px] px-3 py-1 rounded-full text-[#b0becd] hover:text-[#f0f4f8] hover:bg-white/[0.07] transition-all"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {istTime && (
            <span className="font-mono text-[11px] text-[#9fb0c2] px-2.5 py-1 rounded-md border border-white/[0.1] bg-white/[0.03]">
              BOM {istTime} IST
            </span>
          )}
          <a
            href="#contact"
            className="font-mono text-xs px-3 py-1.5 rounded-lg bg-[#f59e0b]/12 text-[#fde68a] border border-[#f59e0b]/30 hover:bg-[#f59e0b]/20 transition-colors"
          >
            Get in touch
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="md:hidden p-2 rounded-lg border border-white/10 text-[#c9d3de] hover:text-white cursor-pointer"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0d1117]/95 backdrop-blur-md px-5 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm text-[#c0cbd6] hover:text-[#f59e0b] transition-colors"
            >
              {item.label}
            </a>
          ))}
          {istTime && (
            <p className="pt-2 border-t border-white/[0.07] font-mono text-[11px] text-[#6e7d8d]">
              Mumbai · {istTime} IST
            </p>
          )}
        </div>
      )}
    </header>
  );
}
