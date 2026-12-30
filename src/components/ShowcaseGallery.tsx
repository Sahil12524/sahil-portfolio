import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { TiltCard } from './TiltCard';

type GalleryCategory = 'all' | 'infrastructure' | 'mods';

interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  category: Exclude<GalleryCategory, 'all'>;
  src: string;
  alt: string;
  tag: string;
  linkLabel: string;
  linkUrl: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'mailbridge-score',
    title: 'Mail-Tester 10/10 Deliverability',
    subtitle: 'MailBridge · Auth Verification',
    caption:
      'Perfect 10/10 score on mail-tester.com confirming aligned SPF, DKIM, DMARC, SpamAssassin pass, and zero blocklist flags across custom-domain outbound mail.',
    category: 'infrastructure',
    src: '/gallery/mailbridge-score.jpg',
    alt: 'Mail-Tester result showing 10/10 score with passing SpamAssassin, authentication, and blocklist checks for MailBridge',
    tag: '10/10 PASS',
    linkLabel: 'MailBridge Repo',
    linkUrl: 'https://github.com/Sahil12524/MailBridge',
  },
  {
    id: 'mailbridge-relay',
    title: 'OCI ARM64 Postfix Relay (250 Ok)',
    subtitle: 'MailBridge · Live mail.log',
    caption:
      'Real Ubuntu 24.04 LTS (aarch64) Postfix log showing authenticated STARTTLS submission relaying out through smtp.email.ap-mumbai-1.oci.oraclecloud.com:587 with status=sent (250 Ok).',
    category: 'infrastructure',
    src: '/gallery/mailbridge-relay.jpg',
    alt: 'Ubuntu 24.04 ARM64 terminal displaying Postfix mail.log relaying via Oracle Cloud Mumbai Email Delivery on port 587 with 250 Ok status',
    tag: '587 / TLS',
    linkLabel: 'MailBridge Repo',
    linkUrl: 'https://github.com/Sahil12524/MailBridge',
  },
  {
    id: 'mailbridge-cloudflare',
    title: 'Cloudflare Email Routing Rules',
    subtitle: 'MailBridge · Inbound Edge',
    caption:
      'Zero-storage inbound mail routing configured on Cloudflare for 9 custom-domain role aliases forwarding directly to Gmail (sensitive domain details redacted).',
    category: 'infrastructure',
    src: '/gallery/mailbridge-cloudflare.jpg',
    alt: 'Cloudflare Email Routing dashboard showing active custom-domain forwarding rules with personal details redacted',
    tag: 'ZERO STORAGE',
    linkLabel: 'MailBridge Repo',
    linkUrl: 'https://github.com/Sahil12524/MailBridge',
  },
  {
    id: 'moderntrainer-vehicles',
    title: 'Dear ImGui Vehicle Spawner',
    subtitle: 'GTAVC Classic ModernTrainer · v1.3.0',
    caption:
      'Custom dark in-game Dear ImGui overlay (.asi) built in C++ featuring searchable categories, live preview thumbnails, and instant vehicle spawning inside GTA: Vice City v1.0.',
    category: 'mods',
    src: '/gallery/moderntrainer-vehicles.webp',
    alt: 'GTAVC Classic ModernTrainer Dear ImGui vehicle spawner displaying preview cards for classic Vice City vehicles',
    tag: 'C++ · ImGui',
    linkLabel: 'Nexus Mods #772',
    linkUrl: 'https://www.nexusmods.com/grandtheftautovicecity/mods/772',
  },
  {
    id: 'modernfixes-menu',
    title: 'Native Modern Fix Pause Menu',
    subtitle: 'GTAVC Classic ModernFixes · v1.1.1',
    caption:
      'Single drop-in d3d8.dll hooking directly into the native Vice City menu with dedicated sections for high-refresh physics, camera/mouse, vehicles, weapons, missions, and bug fixes.',
    category: 'mods',
    src: '/gallery/modernfixes-menu.webp',
    alt: 'GTAVC Classic ModernFixes native in-game pause menu with Graphics, Camera and Mouse, Vehicles, Weapons, Missions, Saving, and World and Fixes options',
    tag: 'd3d8.dll',
    linkLabel: 'Nexus Mods #771',
    linkUrl: 'https://www.nexusmods.com/grandtheftautovicecity/mods/771',
  },
  {
    id: 'moderntrainer-esp',
    title: 'World-to-Screen ESP & Distance Overlay',
    subtitle: 'GTAVC Classic ModernTrainer · Rendering',
    caption:
      'Real-time 3D-to-2D projection overlay rendering bounding boxes, live meter distance readouts, and off-screen directional edge arrows during active gameplay.',
    category: 'mods',
    src: '/gallery/moderntrainer-esp.webp',
    alt: 'GTAVC Classic ModernTrainer in-game overlay showing bounding boxes, distance readouts, and directional edge arrows',
    tag: '3D → 2D Math',
    linkLabel: 'Nexus Mods #772',
    linkUrl: 'https://www.nexusmods.com/grandtheftautovicecity/mods/772',
  },
];

const FILTERS: { id: GalleryCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All', count: GALLERY_ITEMS.length },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    count: GALLERY_ITEMS.filter((i) => i.category === 'infrastructure').length,
  },
  {
    id: 'mods',
    label: 'C++ & Mods',
    count: GALLERY_ITEMS.filter((i) => i.category === 'mods').length,
  },
];

export function ShowcaseGallery() {
  const [filter, setFilter] = useState<GalleryCategory>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(() => {
    if (filter === 'all') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((i) => i.category === filter);
  }, [filter]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + items.length) % items.length));
  }, [items.length]);
  const next = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, close, prev, next]);

  return (
    <section id="showcase" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
            // Proof &amp; Screenshots
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#f0f4f8]">
            Showcase Gallery
          </h2>
          <p className="mt-2 text-[#9fb0c2] text-[14.5px] max-w-xl leading-relaxed">
            Real captures from MailBridge production logs, Cloudflare routing, and published C++ GTA: Vice City mods — click any shot to inspect full size.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#090c10] border border-white/[0.08] w-fit">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  setActiveIndex(null);
                }}
                className={`font-mono text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1a222c] text-[#fde68a] border border-[#f59e0b]/35'
                    : 'text-[#8c99a8] hover:text-[#e8edf2] border border-transparent'
                }`}
              >
                {f.label} <span className="opacity-65">({f.count})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, idx) => (
          <TiltCard key={item.id} maxTilt={2.5} className="rounded-2xl h-full">
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="glass glass-hover rounded-2xl overflow-hidden text-left flex flex-col h-full w-full group cursor-pointer"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#06090e] border-b border-white/[0.08]">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  width={1280}
                  height={720}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070a0f]/75 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                <span className="absolute top-2.5 left-2.5 font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#070a0f]/80 backdrop-blur-md border border-white/[0.14] text-emerald-300">
                  {item.tag}
                </span>
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded-md bg-[#070a0f]/80 backdrop-blur-md border border-white/[0.14] text-[#f0f4f8] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3 h-3 text-[#f59e0b]" />
                  Zoom
                </span>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <p className="font-mono text-[10.5px] text-[#f59e0b]">{item.subtitle}</p>
                <h3 className="mt-1 text-[15.5px] font-semibold text-[#f0f4f8] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#a2b0bf] leading-relaxed line-clamp-2 flex-1">
                  {item.caption}
                </p>
              </div>
            </button>
          </TiltCard>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-xl p-4 sm:p-6"
          onClick={close}
        >
          <div
            className="glass-strong rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl shadow-black/80"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.1] bg-white/[0.03]">
              <div className="min-w-0">
                <p className="font-mono text-[10.5px] text-[#f59e0b] truncate">{activeItem.subtitle}</p>
                <h3 className="text-sm sm:text-base font-semibold text-[#f0f4f8] truncate">
                  {activeItem.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px] text-[#9fb0c2] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08]">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close gallery preview"
                  className="p-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] text-[#d3dce6] hover:text-white hover:border-[#f59e0b]/45 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image viewport */}
            <div className="relative bg-[#05080c] flex items-center justify-center max-h-[68vh] overflow-hidden">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-h-[68vh] w-auto max-w-full object-contain"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#070a0f]/80 border border-white/20 text-[#f0f4f8] hover:border-[#f59e0b]/60 hover:text-[#fde68a] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#070a0f]/80 border border-white/20 text-[#f0f4f8] hover:border-[#f59e0b]/60 hover:text-[#fde68a] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Footer caption + source link */}
            <div className="px-5 py-4 border-t border-white/[0.1] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-[13px] text-[#b8c5d3] leading-relaxed">
                {activeItem.caption}
              </p>
              <a
                href={activeItem.linkUrl}
                target="_blank"
                rel={activeItem.linkUrl.includes('nexusmods.com') ? 'me noopener noreferrer' : 'noopener noreferrer'}
                aria-label={`${activeItem.linkLabel} — ${activeItem.title}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/12 text-[#fde68a] hover:bg-[#f59e0b]/22 transition-colors shrink-0 w-fit"
              >
                <span>{activeItem.linkLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
