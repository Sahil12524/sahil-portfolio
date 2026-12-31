import { lazy, Suspense, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Check,
  Copy,
  Download,
  Gamepad2,
  GitFork,
  Github,
  GraduationCap,
  Heart,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
  RefreshCw,
  Server,
  Shield,
  ShieldCheck,
  Smartphone,
  Star,
  Tag,
  Terminal,
  Wrench,
  Youtube,
} from 'lucide-react';
import {
  COMMUNITY,
  ELSEWHERE_LINKS,
  ENGINEERING_WINS,
  PROFILE,
  PROJECTS,
  SERVICES,
  SKILL_GROUPS,
  TIMELINE,
  type ProjectCategory,
} from './data/portfolio';
import { Navbar } from './components/Navbar';
import { InteractiveTerminal } from './components/InteractiveTerminal';
import { TiltCard } from './components/TiltCard';
import { VisitorIpCard } from './components/VisitorIpCard';
import { useLiveMetrics, type PortfolioMetrics } from './hooks/useLiveMetrics';

const MailBridgeDiagram = lazy(() =>
  import('./components/MailBridgeDiagram').then((m) => ({ default: m.MailBridgeDiagram }))
);
const ShowcaseGallery = lazy(() =>
  import('./components/ShowcaseGallery').then((m) => ({ default: m.ShowcaseGallery }))
);

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'systems', label: 'Systems & C++' },
  { id: 'tools', label: 'Tools' },
];

function formatNum(n: number) {
  return n.toLocaleString('en-US');
}

function formatSyncTime(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return 'recent';
  }
}

function aggregateProjectMetrics(repoNames: string[], metrics: PortfolioMetrics) {
  let stars = 0;
  let forks = 0;
  let downloads = 0;
  let latestTag: string | null = null;
  const tags: { repo: string; tag: string }[] = [];

  for (const name of repoNames) {
    const r = metrics.repos[name];
    if (!r) continue;
    stars += r.stars;
    forks += r.forks;
    downloads += r.downloads;
    if (r.latestTag) {
      tags.push({ repo: name, tag: r.latestTag });
      if (!latestTag) latestTag = r.latestTag;
    }
  }

  return { stars, forks, downloads, latestTag, tags };
}

function sourceBadgeLabel(source: PortfolioMetrics['source']) {
  switch (source) {
    case 'live':
      return 'LIVE · GitHub API';
    case 'cached':
      return 'LIVE · Cached (30m)';
    case 'github-actions':
      return 'SYNCED · Scheduled';
    default:
      return 'SNAPSHOT · GitHub';
  }
}

type VisitorRole = 'recruiter' | 'client' | 'engineer';

const VISITOR_ROLES: { id: VisitorRole; label: string; hint: string; ctaLabel: string; ctaHref: string }[] = [
  {
    id: 'recruiter',
    label: 'Recruiter',
    hint: '15-sec qualification snapshot loaded in terminal.',
    ctaLabel: 'Jump to Experience',
    ctaHref: '#experience',
  },
  {
    id: 'client',
    label: 'Client',
    hint: 'Server setup, custom email & IT support scope loaded.',
    ctaLabel: 'Reach Out',
    ctaHref: '#contact',
  },
  {
    id: 'engineer',
    label: 'Engineer',
    hint: 'Stack & safe commands loaded — try Tab autocomplete.',
    ctaLabel: 'View MailBridge Flow',
    ctaHref: '#architecture',
  },
];

export function App() {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [copied, setCopied] = useState(false);
  const [visitorRole, setVisitorRole] = useState<VisitorRole | null>(null);
  const [terminalTrigger, setTerminalTrigger] = useState<{ id: number; command: string } | null>(null);
  const [showPrivacyNote, setShowPrivacyNote] = useState(false);
  const { metrics, isSyncing, cooldownSeconds, rateLimited, refresh } = useLiveMetrics();

  const selectRole = (role: VisitorRole) => {
    setVisitorRole(role);
    setTerminalTrigger({ id: Date.now(), command: role });
  };

  const activeRoleMeta = VISITOR_ROLES.find((r) => r.id === visitorRole) ?? null;

  const filteredProjects = useMemo(() => {
    if (category === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = PROFILE.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        window.location.href = `mailto:${PROFILE.email}`;
      }
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col relative">
      {/* Layered 3D ambient backdrop with horizon grid and drifting glow orbs */}
      <div className="ambient-scene no-print" aria-hidden="true">
        <div className="perspective-grid" />
        <div className="orb orb-amber" />
        <div className="orb orb-sky" />
        <div className="orb orb-emerald" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
      <Navbar />

      {/* Main Web Portfolio */}
      <main className="flex-1 no-print">
        {/* HERO */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-14 sm:pt-16 sm:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[11.5px] px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 mb-6">
                <span className="h-2 w-2 rounded-full bg-emerald-400 status-pulse" />
                <span>Open to Junior Linux SysAdmin &amp; Infra Roles</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.06] text-[#f0f4f8]">
                {PROFILE.fullName}
              </h1>

              <p className="mt-4 font-mono text-sm sm:text-[15px] text-[#f59e0b]">
                {PROFILE.role} <span className="text-[#8b9ab0]">//</span> {PROFILE.tagline}
              </p>

              <p className="mt-5 text-[15.5px] sm:text-base text-[#a2b0bf] leading-relaxed max-w-xl">
                {PROFILE.summary}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f59e0b] text-[#0b0e11] font-semibold text-sm hover:bg-[#fbbf24] transition-colors shadow-lg shadow-amber-500/15"
                >
                  <Mail className="w-4 h-4" />
                  <span>Hire / Contact</span>
                </a>

                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/14 bg-white/[0.04] text-[#f0f4f8] text-sm font-medium hover:border-[#f59e0b]/40 transition-colors"
                >
                  <Server className="w-4 h-4 text-[#f59e0b]" />
                  <span>View Work</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/[0.1] text-[#b0becd] hover:text-[#f0f4f8] hover:border-white/25 text-xs font-mono transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Resume PDF</span>
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-[#9fb0c2]">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 hover:text-[#fde68a] transition-colors font-mono cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied {PROFILE.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#f59e0b]" />
                      <span>{PROFILE.email}</span>
                    </>
                  )}
                </button>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8b9ab0]" />
                  {PROFILE.location}
                </span>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Sahil Bhandari (Sahil12524) on LinkedIn"
                  className="inline-flex items-center gap-1.5 hover:text-[#fde68a] transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                  LinkedIn
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Sahil Bhandari (Sahil12524) on GitHub"
                  className="inline-flex items-center gap-1.5 hover:text-[#fde68a] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  GitHub
                </a>
                <a
                  href={PROFILE.nexusModsUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Sahil Bhandari (Sahil12524) on Nexus Mods"
                  className="inline-flex items-center gap-1.5 hover:text-[#fde68a] transition-colors"
                >
                  <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Nexus Mods
                </a>
                <a
                  href={PROFILE.youtubeUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Sahil Bhandari (@Sahil_Bhandari) on YouTube"
                  className="inline-flex items-center gap-1.5 hover:text-[#fde68a] transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
                  {PROFILE.youtubeHandle}
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              {/* Friendly interactive visitor-role switcher */}
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] text-[#9fb0c2] mr-1">Visiting as:</span>
                  {VISITOR_ROLES.map((r) => {
                    const active = visitorRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => selectRole(r.id)}
                        className={`font-mono text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#f59e0b]/18 border-[#f59e0b]/55 text-[#fde68a]'
                            : 'bg-white/[0.03] border-white/[0.1] text-[#a9b7c6] hover:text-[#f0f4f8] hover:border-white/25'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPrivacyNote((v) => !v)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-emerald-300/90 hover:text-emerald-200 transition-colors cursor-pointer"
                  aria-expanded={showPrivacyNote}
                >
                  <Shield className="w-3 h-3" />
                  <span>No trackers · Safe visit</span>
                </button>
              </div>

              {showPrivacyNote && (
                <div className="mb-2.5 glass rounded-xl px-3.5 py-2.5 text-[11.5px] text-[#c0cbd6] leading-relaxed border border-emerald-500/25">
                  <span className="text-emerald-300 font-medium">Privacy first:</span> zero analytics
                  cookies, zero ad trackers, and your public IP is never requested unless you click{' '}
                  <span className="font-mono text-[#bae6fd]">Reveal my IP</span> or run{' '}
                  <span className="font-mono text-[#fde68a]">myip</span>. Only a 30-min GitHub stats
                  cache lives in your browser&apos;s localStorage.
                </div>
              )}

              <TiltCard maxTilt={2.5} className="rounded-2xl">
                <InteractiveTerminal metrics={metrics} trigger={terminalTrigger} />
              </TiltCard>

              {activeRoleMeta && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-[11.5px]">
                  <span className="text-[#b0becd]">{activeRoleMeta.hint}</span>
                  <a
                    href={activeRoleMeta.ctaHref}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#fde68a] hover:text-[#f59e0b] transition-colors shrink-0"
                  >
                    <span>{activeRoleMeta.ctaLabel}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Live GitHub Telemetry Strip */}
          <div className="mt-14">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#9fb0c2]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    rateLimited
                      ? 'bg-amber-400'
                      : metrics.source === 'live' || metrics.source === 'cached'
                        ? 'bg-emerald-400 status-pulse'
                        : 'bg-[#f59e0b]'
                  }`}
                />
                <span>{rateLimited ? 'FALLBACK · Rate-limit safe' : sourceBadgeLabel(metrics.source)}</span>
                <span className="text-[#6f8094]">·</span>
                <span className="text-[#8b9ab0]">updated {formatSyncTime(metrics.updatedAt)}</span>
              </div>

              <button
                type="button"
                onClick={refresh}
                disabled={isSyncing || cooldownSeconds > 0 || rateLimited}
                title={
                  rateLimited
                    ? 'GitHub API quota paused — showing scheduled snapshot'
                    : cooldownSeconds > 0
                      ? `Protected against rate limits — wait ${cooldownSeconds}s`
                      : 'Fetch fresh GitHub stats (60s cooldown)'
                }
                className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded-lg border border-white/[0.1] bg-white/[0.025] text-[#a9b7c6] hover:text-[#fde68a] hover:border-[#f59e0b]/40 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-[#f59e0b]' : ''}`} />
                <span>
                  {isSyncing
                    ? 'Syncing...'
                    : rateLimited
                      ? 'Snapshot mode'
                      : cooldownSeconds > 0
                        ? `Wait ${cooldownSeconds}s`
                        : 'Refresh'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <div className="panel rounded-xl px-4 py-4">
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#f0f4f8]">
                  {formatNum(metrics.profile.totalDownloads)}
                </div>
                <div className="mt-1 text-xs font-medium text-[#d3dce6]">Release Downloads</div>
                <div className="mt-0.5 font-mono text-[10.5px] text-[#8b9ab0]">
                  GitHub Releases (auto)
                </div>
              </div>

              <div className="panel rounded-xl px-4 py-4">
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#f0f4f8]">
                  {formatNum(metrics.profile.totalStars)}
                </div>
                <div className="mt-1 text-xs font-medium text-[#d3dce6]">GitHub Stars</div>
                <div className="mt-0.5 font-mono text-[10.5px] text-[#8b9ab0]">
                  Across owner repos
                </div>
              </div>

              <div className="panel rounded-xl px-4 py-4">
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#f0f4f8]">
                  {formatNum(metrics.profile.totalForks)}
                </div>
                <div className="mt-1 text-xs font-medium text-[#d3dce6]">Repository Forks</div>
                <div className="mt-0.5 font-mono text-[10.5px] text-[#8b9ab0]">
                  Community forks
                </div>
              </div>

              <div className="panel rounded-xl px-4 py-4">
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#f0f4f8]">
                  {formatNum(metrics.profile.publicRepos)}
                </div>
                <div className="mt-1 text-xs font-medium text-[#d3dce6]">Public Repos</div>
                <div className="mt-0.5 font-mono text-[10.5px] text-[#8b9ab0]">
                  {formatNum(metrics.profile.followers)} followers
                </div>
              </div>

              <a
                href={PROFILE.nexusModsUrl}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label="Sahil Bhandari (Sahil12524) mods on Nexus Mods"
                className="panel panel-hover rounded-xl px-4 py-4 col-span-2 sm:col-span-1 flex flex-col justify-between group"
              >
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#f0f4f8] flex items-center justify-between">
                    <span>
                      {metrics.nexusMods.totalDownloads !== null
                        ? formatNum(metrics.nexusMods.totalDownloads)
                        : 'Live'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#8b9ab0] group-hover:text-[#f59e0b] transition-colors" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#d3dce6]">Nexus Mods</div>
                </div>
                <div className="mt-0.5 font-mono text-[10.5px] text-[#8b9ab0]">
                  {metrics.nexusMods.configured ? 'Synced via API' : '2 GTA:VC packages ↗'}
                </div>
              </a>
            </div>
          </div>

          {/* How I Can Help — crisp 3-card value strip for HR & freelance clients */}
          <div className="mt-12 grid md:grid-cols-3 gap-4">
            {SERVICES.map((svc) => {
              const Icon =
                svc.id === 'linux-cloud'
                  ? Terminal
                  : svc.id === 'mail-dns'
                    ? ShieldCheck
                    : Wrench;
              return (
                <TiltCard key={svc.id} maxTilt={2.5} className="rounded-2xl">
                  <div className="glass glass-hover rounded-2xl p-5 h-full flex flex-col">
                    <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-[#f59e0b] mb-3.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h2 className="text-[16px] font-semibold text-[#f0f4f8]">{svc.title}</h2>
                    <p className="mt-1.5 text-[13px] text-[#a2b0bf] leading-relaxed flex-1">
                      {svc.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {svc.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[#b0becd]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* MAILBRIDGE ARCHITECTURE SPOTLIGHT */}
        <Suspense fallback={<div id="architecture" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 min-h-[520px]" aria-hidden="true" />}>
          <MailBridgeDiagram />
        </Suspense>

        {/* ENGINEERING OUTCOMES — REAL PROBLEMS SOLVED */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 sm:pb-14">
          <div className="mb-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
              // Problems Solved · Verifiable Outcomes
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#f0f4f8]">
              Real Operational Decisions
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENGINEERING_WINS.map((win) => (
              <TiltCard key={win.id} maxTilt={2.5} className="rounded-2xl">
                <div className="glass glass-hover rounded-2xl p-5 h-full flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.09] text-[#f59e0b]">
                      {win.code}
                    </span>
                  </div>
                  <h3 className="text-[15.5px] font-semibold text-[#f0f4f8] leading-snug">
                    {win.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] text-[#a9b7c6] leading-relaxed flex-1">
                    {win.outcome}
                  </p>
                  <span className="mt-4 pt-3 border-t border-white/[0.07] font-mono text-[10.5px] text-emerald-300">
                    {win.tag}
                  </span>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
                // Systems &amp; Open Source
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#e8edf2]">
                Selected Projects
              </h2>
            </div>

            <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#090c10] border border-white/[0.08] w-fit">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`font-mono text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1a222c] text-[#fde68a] border border-[#f59e0b]/35'
                        : 'text-[#8c99a8] hover:text-[#e8edf2] border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {filteredProjects.map((project) => {
              const live = aggregateProjectMetrics(project.repos, metrics);
              const isWide = category === 'all' && project.id === 'low-level-labs';
              const hasRepoMetrics = project.repos.length > 0;
              return (
                <TiltCard
                  key={project.id}
                  maxTilt={2.5}
                  className={`rounded-2xl h-full ${isWide ? 'md:col-span-2' : ''}`}
                >
                <article
                  className="glass glass-hover rounded-2xl p-6 flex flex-col h-full"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[#9fb0c2]">
                          {project.code}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#8b9ab0]">{project.period}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-[#f0f4f8]">{project.title}</h3>
                      <p className="font-mono text-xs text-[#f59e0b] mt-0.5">{project.subtitle}</p>
                    </div>
                    <span className="font-mono text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 shrink-0">
                      {project.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-[#a2b0bf] leading-relaxed">{project.summary}</p>

                  <ul className="mt-4 space-y-2 text-[13px] text-[#c0cbd6] leading-relaxed flex-1">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#f59e0b] font-mono text-xs mt-0.5 shrink-0">›</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Live GitHub Metrics Pills */}
                  {hasRepoMetrics ? (
                    <div className="mt-5 flex flex-wrap gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-white/[0.08] font-mono text-[11px]">
                        <Star className="w-3 h-3 text-[#f59e0b]" />
                        <span className="text-[#f0f4f8] font-semibold">{formatNum(live.stars)}</span>
                        <span className="text-[#8b9ab0]">stars</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-white/[0.08] font-mono text-[11px]">
                        <GitFork className="w-3 h-3 text-[#9fb0c2]" />
                        <span className="text-[#f0f4f8] font-semibold">{formatNum(live.forks)}</span>
                        <span className="text-[#8b9ab0]">forks</span>
                      </div>

                      {live.downloads > 0 && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-emerald-500/20 font-mono text-[11px]">
                          <Download className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-300 font-semibold">
                            {formatNum(live.downloads)}
                          </span>
                          <span className="text-[#8b9ab0]">DL</span>
                        </div>
                      )}

                      {live.tags.length === 1 && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-[#f59e0b]/25 font-mono text-[11px]">
                          <Tag className="w-3 h-3 text-[#f59e0b]" />
                          <span className="text-[#fde68a]">{live.tags[0].tag}</span>
                        </div>
                      )}

                      {live.tags.length > 1 && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-[#f59e0b]/25 font-mono text-[11px]">
                          <Tag className="w-3 h-3 text-[#f59e0b]" />
                          <span className="text-[#fde68a]">
                            {live.tags.map((t) => t.tag).join(' · ')}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090c10] border border-white/[0.08] font-mono text-[11px] text-[#b0becd]">
                        <Server className="w-3 h-3 text-[#f59e0b]" />
                        <span>Self-hosted private lab · 104 km remote tunnel</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.07] text-[#9fb0c2]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.07] flex flex-wrap gap-4">
                    {project.links.map((link) => {
                      const isNexus = link.url.includes('nexusmods.com');
                      const LinkIcon = isNexus ? Gamepad2 : Github;
                      return (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#e8edf2] hover:text-[#f59e0b] transition-colors"
                        >
                          <LinkIcon className="w-3.5 h-3.5 text-[#8b9ab0]" />
                          <span>{link.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      );
                    })}
                  </div>
                </article>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* SHOWCASE GALLERY — REAL SCREENSHOTS & PROOF */}
        <Suspense fallback={<div id="showcase" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 min-h-[680px]" aria-hidden="true" />}>
          <ShowcaseGallery />
        </Suspense>

        {/* TECHNICAL STACK */}
        <section id="stack" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="mb-9">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
              // Capabilities Inventory
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#e8edf2]">Technical Stack</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SKILL_GROUPS.map((group) => (
              <TiltCard
                key={group.id}
                maxTilt={2.5}
                className={`rounded-2xl ${
                  group.id === 'programming' ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
              <div className="glass glass-hover rounded-2xl p-5 flex flex-col h-full">
                <span className="font-mono text-[11px] text-[#8b9ab0] mb-2">{group.path}</span>
                <h3 className="text-lg font-semibold text-[#f0f4f8]">{group.title}</h3>
                <p className="mt-1.5 text-xs text-[#9fb0c2] leading-relaxed">{group.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-black/35 border border-white/[0.1] text-[#d3dce6]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* EXPERIENCE & EDUCATION */}
        <section id="experience" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="mb-9">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
              // Track Record
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#e8edf2]">
              Experience &amp; Education
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 relative pl-6 border-l border-white/[0.1] space-y-6">
              {TIMELINE.map((item) => {
                const Icon = item.kind === 'experience' ? Briefcase : GraduationCap;
                return (
                  <div key={item.id} className="relative panel rounded-2xl p-5 sm:p-6">
                    <span className="absolute -left-[33px] top-6 h-4 w-4 rounded-full bg-[#0b0e11] border-2 border-[#f59e0b]" />
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-[#090c10] border border-white/[0.08] mt-0.5 shrink-0">
                          <Icon className="w-4 h-4 text-[#f59e0b]" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-[#f0f4f8]">{item.title}</h3>
                          <p className="text-sm text-[#a2b0bf]">{item.organization}</p>
                          <p className="font-mono text-[11px] text-[#8b9ab0] mt-1">
                            {item.period} · {item.location}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#f59e0b]/12 text-[#fde68a] border border-[#f59e0b]/25">
                        {item.badge}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2 text-[13.5px] text-[#c0cbd6] leading-relaxed">
                      {item.details.map((d) => (
                        <li key={d} className="flex items-start gap-2.5">
                          <span className="text-[#f59e0b] font-mono text-xs mt-0.5 shrink-0">›</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Philosophy + quick links */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="panel rounded-2xl p-6 flex-1 flex flex-col justify-center">
                <p className="font-mono text-[11px] text-emerald-400 mb-2">// Operations Philosophy</p>
                <p className="text-[15px] text-[#d3dce6] leading-relaxed">
                  Keep infrastructure minimal, document failure modes, sandbox changes in VMs before
                  touching production, and automate repetitive tasks with simple Bash and systemd units.
                </p>
                <div className="mt-5 pt-4 border-t border-white/[0.08] grid grid-cols-2 gap-3 font-mono text-[11px]">
                  <div className="rounded-lg bg-[#090c10] border border-white/[0.07] p-3">
                    <div className="text-[#f59e0b] font-semibold">Root-Cause</div>
                    <div className="text-[#95a4b5] mt-0.5">Verify logs, DNS &amp; TLS</div>
                  </div>
                  <div className="rounded-lg bg-[#090c10] border border-white/[0.07] p-3">
                    <div className="text-emerald-400 font-semibold">Safe Changes</div>
                    <div className="text-[#95a4b5] mt-0.5">VM sandbox first</div>
                  </div>
                </div>
              </div>

              <div className="panel rounded-2xl p-5">
                <p className="font-mono text-[11px] text-[#f59e0b] mb-2">// Auto-Synced Metrics</p>
                <p className="text-xs text-[#a2b0bf] leading-relaxed">
                  GitHub stars, forks, release downloads, repo counts, and latest tags refresh
                  automatically in the browser (30-min cache) and via a scheduled GitHub Actions
                  workflow (<code className="text-[#d3dce6]">sync-metrics.yml</code>) every 6 hours.
                </p>
              </div>
            </div>
          </div>

          {/* 3x2 Profiles & Community Grid */}
          <div className="mt-10">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8b9ab0] mb-4">
              Profiles, Published Work &amp; Community
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMMUNITY.map((entry) => {
                const Icon =
                  entry.id === 'youtube'
                    ? Youtube
                    : entry.id === 'linkedin'
                      ? Linkedin
                      : entry.id === 'nexusmods'
                        ? Gamepad2
                        : entry.id === 'playstore'
                          ? Smartphone
                          : entry.id === 'discord'
                            ? MessageSquare
                            : Github;
                return (
                  <a
                    key={entry.id}
                    href={entry.url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={`Sahil Bhandari (Sahil12524) — ${entry.title}`}
                    className="panel panel-hover rounded-2xl p-5 flex flex-col h-full group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-5 h-5 text-[#f59e0b] shrink-0" />
                        <div className="min-w-0">
                          <h3 className="text-[15.5px] font-semibold text-[#f0f4f8] group-hover:text-[#fde68a] transition-colors truncate">
                            {entry.title}
                          </h3>
                          <p className="font-mono text-[10.5px] text-[#8b9ab0] truncate">{entry.handle}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#8b9ab0] group-hover:text-[#f59e0b] transition-colors shrink-0" />
                    </div>
                    <p className="mt-3 text-[12.5px] text-[#a2b0bf] leading-relaxed flex-1">
                      {entry.description}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {entry.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.03] border border-white/[0.07] text-[#9fb0c2]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Subtle secondary strip for Razorpay & Steam */}
            <div className="mt-4 glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8b9ab0]">
                Also elsewhere
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {ELSEWHERE_LINKS.map((item) => {
                  const isDonate = item.id === 'razorpay';
                  const Icon = isDonate
                    ? Heart
                    : item.id === 'instagram'
                      ? Instagram
                      : item.id === 'orcid'
                        ? BadgeCheck
                        : Gamepad2;
                  return (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel={isDonate ? 'noopener noreferrer' : 'me noopener noreferrer'}
                      aria-label={`${item.label} — Sahil Bhandari (Sahil12524)`}
                      title={item.note}
                      className={`inline-flex items-center gap-1.5 font-mono text-[11.5px] px-3 py-1 rounded-lg border transition-colors ${
                        isDonate
                          ? 'bg-[#f59e0b]/10 border-[#f59e0b]/35 text-[#fde68a] hover:bg-[#f59e0b]/18 hover:border-[#f59e0b]/55'
                          : 'bg-white/[0.03] border-white/[0.09] text-[#c0cbd6] hover:text-[#fde68a] hover:border-[#f59e0b]/40'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isDonate ? 'text-[#f59e0b]' : 'text-[#9fb0c2]'}`} />
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-75" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-14">
          <div className="glass-strong rounded-3xl p-7 sm:p-10 relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
                  // Reach Out
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#f0f4f8]">
                  Let&apos;s talk infrastructure.
                </h2>
                <p className="mt-3 text-[#a2b0bf] max-w-xl text-[15px] leading-relaxed">
                  Available for Junior Linux System Administrator, Cloud/Infrastructure Support,
                  and IT Operations roles — or freelance troubleshooting and server setup projects.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#f59e0b] text-[#0b0e11] font-semibold text-sm hover:bg-[#fbbf24] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{PROFILE.email}</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Sahil Bhandari (Sahil12524) on LinkedIn"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/12 bg-white/[0.03] text-[#e8edf2] font-mono text-xs hover:border-[#f59e0b]/40 transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>linkedin.com/in/sahil12524</span>
                </a>
                <a
                  href={PROFILE.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/12 bg-white/[0.03] text-[#e8edf2] font-mono text-xs hover:border-[#f59e0b]/40 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#f59e0b]" />
                  <span>{PROFILE.phone}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Optional visitor network diagnostic bar (opt-in, zero requests until clicked) */}
          <div className="mt-5">
            <VisitorIpCard />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-white/[0.1] bg-[#070a0f]/45 backdrop-blur-md py-7">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9fb0c2]">
          <p className="font-mono">
            © <time dateTime={String(new Date().getFullYear())}>{new Date().getFullYear()}</time> {PROFILE.shortName} ({PROFILE.githubHandle}) · Hosted on GitHub Pages &amp; Cloudflare
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono">
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (Sahil12524) on LinkedIn"
              className="hover:text-[#e8edf2] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (Sahil12524) on GitHub"
              className="hover:text-[#e8edf2] transition-colors"
            >
              GitHub
            </a>
            <a
              href={PROFILE.googlePlayUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (Sahil12524) on Google Play"
              className="hover:text-[#e8edf2] transition-colors"
            >
              Google Play
            </a>
            <a
              href={PROFILE.nexusModsUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (Sahil12524) on Nexus Mods"
              className="hover:text-[#e8edf2] transition-colors"
            >
              Nexus Mods
            </a>
            <a
              href={PROFILE.youtubeUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (@Sahil_Bhandari) on YouTube"
              className="hover:text-[#e8edf2] transition-colors"
            >
              YouTube
            </a>
            <a
              href={PROFILE.discordUrl}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="Sahil Bhandari (Sahil12524) Discord Community"
              className="hover:text-[#e8edf2] transition-colors"
            >
              Discord
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email Sahil Bhandari at sahil@sahilbhandari.uk"
              className="hover:text-[#e8edf2] transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </footer>

      {/* Print-only clean resume layout */}
      <div className="hidden print-only print-shell p-8 max-w-4xl mx-auto text-sm leading-snug">
        <div className="border-b-2 border-gray-900 pb-3 mb-4">
          <div role="heading" aria-level={1} className="text-2xl font-bold tracking-tight">
            {PROFILE.fullName}
          </div>
          <p className="font-medium text-gray-700 mt-0.5">
            {PROFILE.role} | {PROFILE.tagline}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {PROFILE.location} | {PROFILE.phone} | {PROFILE.email} | linkedin.com/{PROFILE.linkedinHandle} | github.com/{PROFILE.githubHandle} | {PROFILE.domain}
          </p>
        </div>

        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-300 pb-0.5 mb-1.5">
            Professional Summary
          </h2>
          <p className="text-xs text-gray-800">{PROFILE.summary}</p>
        </section>

        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-300 pb-0.5 mb-1.5">
            Technical Skills
          </h2>
          <ul className="space-y-1 text-xs text-gray-800">
            {SKILL_GROUPS.map((g) => (
              <li key={g.id}>
                <strong>{g.title}:</strong> {g.items.join(', ')}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-300 pb-0.5 mb-1.5">
            Projects
          </h2>
          <div className="space-y-2.5 text-xs">
            {PROJECTS.slice(0, 4).map((p) => (
              <div key={p.id}>
                <div className="font-semibold">
                  {p.title}: {p.subtitle} <span className="font-normal text-gray-600">| {p.period}</span>
                </div>
                <ul className="list-disc pl-4 text-gray-800 space-y-0.5 mt-0.5">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider border-b border-gray-300 pb-0.5 mb-1.5">
            Experience &amp; Education
          </h2>
          <div className="space-y-2 text-xs">
            {TIMELINE.map((t) => (
              <div key={t.id}>
                <div className="font-semibold">
                  {t.title} — {t.organization}{' '}
                  <span className="font-normal text-gray-600">
                    | {t.location} | {t.period}
                  </span>
                </div>
                <ul className="list-disc pl-4 text-gray-800 mt-0.5 space-y-0.5">
                  {t.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}

export default App;
