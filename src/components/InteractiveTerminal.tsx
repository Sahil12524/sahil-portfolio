import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Terminal } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { PortfolioMetrics } from '../hooks/useLiveMetrics';

type LineKind = 'cmd' | 'out' | 'ok' | 'amber' | 'muted';

interface TerminalLine {
  id: number;
  kind: LineKind;
  text: string;
}

const COMMAND_LIST = [
  'tour',
  'help',
  'gh stats',
  'systemctl status',
  'ls projects',
  'myip',
  'cat contact.txt',
  'clear',
];

const AUTOCOMPLETE_CMDS = [
  'tour',
  'help',
  'whoami',
  'neofetch',
  'gh stats',
  'systemctl status',
  'ls projects',
  'myip',
  'cat contact.txt',
  'dig sahilbhandari.uk',
  'recruiter',
  'client',
  'engineer',
  'clear',
];

const INITIAL_LINES: TerminalLine[] = [
  { id: 1, kind: 'muted', text: 'Welcome to sahilbhandari.uk (safe read-only shell)' },
  { id: 2, kind: 'muted', text: 'Pick a visitor role above, click "tour", or type "help".' },
  { id: 3, kind: 'cmd', text: 'neofetch' },
  { id: 4, kind: 'amber', text: 'sahil@oci-arm64' },
  { id: 5, kind: 'muted', text: '──────────────────────────────' },
  { id: 6, kind: 'out', text: 'Role      : Linux System Administrator (Infra)' },
  { id: 7, kind: 'out', text: 'Focus     : OCI ARM64 · Docker · Postfix · DNS/HA' },
  { id: 8, kind: 'out', text: 'Host      : sahilbhandari.uk (GitHub Pages + CF)' },
  { id: 9, kind: 'out', text: 'Location  : Mumbai, India (IST / UTC+5:30)' },
  { id: 10, kind: 'ok', text: 'Services  : mailbridge ✓  keepalived ✓' },
];

function fmt(n: number) {
  return n.toLocaleString('en-US');
}

function runCommand(raw: string, metrics: PortfolioMetrics): Omit<TerminalLine, 'id'>[] | 'CLEAR' {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return [];

  if (cmd === 'clear') return 'CLEAR';

  if (cmd === 'recruiter') {
    return [
      { kind: 'amber', text: '── 15-Second Hiring Snapshot ──' },
      { kind: 'out', text: 'Candidate : Sahil Bhandari (Mumbai, India)' },
      { kind: 'out', text: 'Target    : Junior Linux SysAdmin / Infra / IT Ops' },
      { kind: 'out', text: 'Education : Diploma CS · B.Sc. IT (Pursuing)' },
      { kind: 'ok', text: `Shipped   : MailBridge · HA DNS · ${fmt(metrics.profile.totalDownloads)} DL · ${fmt(metrics.profile.totalStars)}★` },
      { kind: 'ok', text: 'Standout  : Live TLS fix · VM-first safety · x86-64' },
      { kind: 'muted', text: 'Tip: Click "Resume PDF" or "LinkedIn" to connect.' },
    ];
  }

  if (cmd === 'client') {
    return [
      { kind: 'amber', text: '── Freelance & Support Overview ──' },
      { kind: 'ok', text: '✓ Custom-domain email (Postfix / Cloudflare / TLS)' },
      { kind: 'ok', text: '✓ Linux / OCI VPS setup, Docker & reverse proxies' },
      { kind: 'ok', text: '✓ Hardware, OS & network troubleshooting' },
      { kind: 'ok', text: '✓ Clean installs & VM-tested zero-loss fixes' },
      { kind: 'muted', text: `Reach out: ${PROFILE.email}` },
    ];
  }

  if (cmd === 'engineer') {
    return [
      { kind: 'amber', text: '── Stack & Labs Overview ──' },
      { kind: 'out', text: 'Edge/DNS  : Cloudflare · Caddy · Pi-hole + DoH' },
      { kind: 'out', text: 'Mail/HA   : Postfix 587/STARTTLS · Dovecot · VRRP' },
      { kind: 'out', text: 'Systems   : C · C++ (d3d8.dll/.asi) · x86-64 NASM' },
      { kind: 'ok', text: 'Fun cmds  : systemctl status · dig · myip · gh stats' },
      { kind: 'muted', text: 'Scroll down to inspect the MailBridge flow diagram.' },
    ];
  }

  if (cmd === 'help' || cmd === '?') {
    return [
      { kind: 'amber', text: 'Available read-only commands (Tab autocompletes):' },
      { kind: 'out', text: '  tour                guided 3-step showcase' },
      { kind: 'out', text: '  recruiter / client / engineer  tailored summaries' },
      { kind: 'out', text: '  gh stats            live GitHub stars/forks/DL' },
      { kind: 'out', text: '  systemctl status    core stack & lab status' },
      { kind: 'out', text: '  ls projects         featured repos & live DL' },
      { kind: 'out', text: '  myip                show your public IP (opt-in)' },
      { kind: 'out', text: '  dig sahilbhandari   DNS & email auth overview' },
      { kind: 'out', text: '  cat contact.txt     email, LinkedIn, Nexus, GH' },
      { kind: 'out', text: '  clear               clear terminal output' },
    ];
  }

  if (cmd === 'gh stats' || cmd === 'stats') {
    return [
      { kind: 'amber', text: `GitHub Telemetry (${metrics.source.toUpperCase()})` },
      { kind: 'muted', text: '──────────────────────────────' },
      { kind: 'ok', text: `Public Repos : ${fmt(metrics.profile.publicRepos)}` },
      { kind: 'ok', text: `Total Stars  : ${fmt(metrics.profile.totalStars)}` },
      { kind: 'ok', text: `Total Forks  : ${fmt(metrics.profile.totalForks)}` },
      { kind: 'ok', text: `Release DL   : ${fmt(metrics.profile.totalDownloads)}` },
      { kind: 'out', text: `Followers    : ${fmt(metrics.profile.followers)}` },
    ];
  }

  if (cmd === 'whoami') {
    return [
      { kind: 'amber', text: PROFILE.fullName },
      { kind: 'out', text: `${PROFILE.role} | ${PROFILE.tagline}` },
      { kind: 'out', text: 'Diploma in Computer Engineering · B.Sc. IT' },
      { kind: 'out', text: 'Ubuntu ARM64 · Docker · Postfix · WireGuard · Bash.' },
    ];
  }

  if (cmd === 'neofetch') {
    return [
      { kind: 'amber', text: 'sahil@oci-arm64' },
      { kind: 'muted', text: '──────────────────────────────' },
      { kind: 'out', text: 'OS        : Ubuntu Server (ARM64) / Linux Mint' },
      { kind: 'out', text: 'Cloud     : Oracle Cloud Infrastructure (OCI)' },
      { kind: 'out', text: 'Edge      : Cloudflare DNS + Email Routing + Caddy' },
      { kind: 'out', text: 'Mail      : Postfix 587/STARTTLS + Dovecot + OCI' },
      { kind: 'out', text: 'HA        : Keepalived (VRRP) + Pi-hole + DoH' },
      {
        kind: 'ok',
        text: `GitHub    : ${fmt(metrics.profile.publicRepos)} repos · ${fmt(metrics.profile.totalStars)}★ · ${fmt(metrics.profile.totalDownloads)} DL`,
      },
    ];
  }

  if (cmd === 'systemctl status' || cmd === 'systemctl') {
    return [
      { kind: 'ok', text: '● postfix.service      active  587/STARTTLS' },
      { kind: 'ok', text: '● dovecot-sasl         active  MariaDB auth' },
      { kind: 'ok', text: '● caddy-proxy          active  ACME auto-TLS' },
      { kind: 'ok', text: '● keepalived-vrrp      active  DNS failover' },
      { kind: 'ok', text: '● cert-renew.timer     waiting systemd hook' },
      { kind: 'amber', text: '● docker-stack         nextcloud · vaultwarden' },
    ];
  }

  if (cmd === 'ls projects' || cmd === 'ls') {
    const r = metrics.repos;
    return [
      { kind: 'out', text: `mailbridge/          ${r.MailBridge?.stars ?? 0}★   Postfix + OCI relay` },
      { kind: 'out', text: `pihole-doh-wg/       ${r['pihole-doh-wireguard']?.stars ?? 0}★  DNS privacy & VPN` },
      {
        kind: 'out',
        text: `gtavc-modernfixes/   ${fmt(r['GTAVC-Classic-ModernFixes']?.downloads ?? 0)} DL  ${r['GTAVC-Classic-ModernFixes']?.latestTag ?? ''}`,
      },
      {
        kind: 'out',
        text: `gtavc-moderntrainer/ ${fmt(r['GTAVC-Classic-ModernTrainer']?.downloads ?? 0)} DL  ${r['GTAVC-Classic-ModernTrainer']?.latestTag ?? ''}`,
      },
      {
        kind: 'out',
        text: `minecraft-utility/   ${fmt(r['Minecraft-Launch-Script-VB-WinForms']?.downloads ?? 0)} DL  ${r['Minecraft-Launch-Script-VB-WinForms']?.latestTag ?? ''}`,
      },
      {
        kind: 'out',
        text: `copyq-sanitizer/     ${r['CopyQ-Clipboard-Sanitizer']?.latestTag ?? 'active'}  secret redaction`,
      },
    ];
  }

  if (cmd === 'cat contact.txt' || cmd === 'contact') {
    return [
      { kind: 'out', text: `email    : ${PROFILE.email}` },
      { kind: 'out', text: `phone    : ${PROFILE.phone}` },
      { kind: 'out', text: `linkedin : ${PROFILE.linkedinUrl}` },
      { kind: 'out', text: `github   : ${PROFILE.githubUrl}` },
      { kind: 'out', text: `play     : ${PROFILE.googlePlayUrl}` },
      { kind: 'out', text: `nexus    : ${PROFILE.nexusModsUrl}` },
      { kind: 'out', text: `orcid    : ${PROFILE.orcidUrl}` },
      { kind: 'out', text: `discord  : ${PROFILE.discordProfileUrl}` },
      { kind: 'out', text: `server   : ${PROFILE.discordUrl}` },
      { kind: 'out', text: `insta    : ${PROFILE.instagramUrl}` },
      { kind: 'out', text: `youtube  : ${PROFILE.youtubeUrl}` },
      { kind: 'out', text: `razorpay : ${PROFILE.razorpayUrl}` },
    ];
  }

  if (cmd.startsWith('dig')) {
    return [
      { kind: 'muted', text: `;; QUESTION: ${PROFILE.domain}. IN ANY` },
      { kind: 'ok', text: `${PROFILE.domain}.  CNAME   GitHub Pages (HTTPS)` },
      { kind: 'out', text: `${PROFILE.domain}.  MX      Cloudflare -> Gmail` },
      { kind: 'out', text: `${PROFILE.domain}.  TXT     SPF · DKIM · DMARC` },
      { kind: 'muted', text: ';; VPS handles outbound SMTP + SASL only.' },
    ];
  }

  return [
    { kind: 'muted', text: `bash: ${cmd}: command not found.` },
    { kind: 'muted', text: 'Try "tour" or "help" (Tab autocompletes).' },
  ];
}

interface InteractiveTerminalProps {
  metrics: PortfolioMetrics;
  trigger?: { id: number; command: string } | null;
}

export function InteractiveTerminal({ metrics, trigger }: InteractiveTerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL_LINES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>(['neofetch']);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [tourRunning, setTourRunning] = useState(false);
  const nextId = useRef(20);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const lastTriggerId = useRef<number | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const appendCommandOutput = useCallback(
    (trimmed: string) => {
      const result = runCommand(trimmed, metrics);
      if (result === 'CLEAR') {
        setLines([{ id: nextId.current++, kind: 'muted', text: 'Terminal cleared. Type "help" or click "tour".' }]);
      } else {
        const additions: TerminalLine[] = [
          { id: nextId.current++, kind: 'cmd', text: trimmed },
          ...result.map((entry) => ({ ...entry, id: nextId.current++ })),
        ];
        setLines((prev) => [...prev, ...additions]);
      }
    },
    [metrics]
  );

  const runTour = useCallback(() => {
    if (tourRunning) return;
    setTourRunning(true);
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    setLines([{ id: nextId.current++, kind: 'amber', text: 'Starting safe 3-step guided tour...' }]);

    const steps = ['whoami', 'systemctl status', 'gh stats'];
    steps.forEach((step, idx) => {
      const t = window.setTimeout(() => {
        appendCommandOutput(step);
        if (idx === steps.length - 1) {
          const done = window.setTimeout(() => {
            setLines((prev) => [
              ...prev,
              { id: nextId.current++, kind: 'muted', text: 'Tour complete! Try "myip", "dig", or scroll down.' },
            ]);
            setTourRunning(false);
          }, 500);
          timersRef.current.push(done);
        }
      }, idx * 850 + 300);
      timersRef.current.push(t);
    });
  }, [appendCommandOutput, tourRunning]);

  const execute = useCallback(
    async (command: string) => {
      const trimmed = command.trim();
      if (!trimmed) return;
      const lower = trimmed.toLowerCase();

      setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
      setHistIdx(-1);
      setInput('');

      if (lower === 'tour') {
        runTour();
        return;
      }

      if (lower === 'myip' || lower === 'curl ifconfig.me' || lower === 'ip') {
        const pendingId = nextId.current++;
        setLines((prev) => [
          ...prev,
          { id: nextId.current++, kind: 'cmd', text: trimmed },
          { id: pendingId, kind: 'muted', text: 'Resolving public IP via api64.ipify.org...' },
        ]);
        try {
          const res = await fetch('https://api64.ipify.org?format=json', { cache: 'no-store' });
          const data = (await res.json()) as { ip?: string };
          const ip = data.ip || 'unknown';
          const ver = ip.includes(':') ? 'IPv6' : 'IPv4';
          setLines((prev) =>
            prev.map((line) =>
              line.id === pendingId ? { id: pendingId, kind: 'ok', text: `${ip}  (${ver})` } : line
            )
          );
        } catch {
          setLines((prev) =>
            prev.map((line) =>
              line.id === pendingId
                ? { id: pendingId, kind: 'amber', text: 'Unable to resolve IP (blocked or offline).' }
                : line
            )
          );
        }
        return;
      }

      appendCommandOutput(trimmed);
    },
    [appendCommandOutput, runTour]
  );

  // Trigger command when visitor clicks a role pill outside the terminal
  useEffect(() => {
    if (!trigger || trigger.id === lastTriggerId.current) return;
    lastTriggerId.current = trigger.id;
    void execute(trigger.command);
  }, [trigger, execute]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void execute(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = AUTOCOMPLETE_CMDS.find((c) => c.startsWith(q));
      if (match) setInput(match);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const idx = histIdx - 1;
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <div
      className="glass-strong rounded-2xl overflow-hidden flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Window chrome */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.1] bg-white/[0.03]">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#9fb0c2]">
          <Terminal className="w-3.5 h-3.5 text-[#f59e0b]" />
          <span>sahil@oci-arm64: ~</span>
        </div>
        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          ssh:read-only
        </span>
      </div>

      {/* Output area */}
      <div
        ref={scrollRef}
        className="term-scroll p-4 h-[305px] sm:h-[325px] overflow-y-auto font-mono text-[12px] leading-relaxed space-y-1 bg-[#06090e]/75"
      >
        {lines.map((line) => {
          if (line.kind === 'cmd') {
            return (
              <div key={line.id} className="pt-1.5 first:pt-0 text-[#e8edf2] break-words">
                <span className="text-emerald-400">sahil@oci</span>
                <span className="text-[#8b9ab0]">:</span>
                <span className="text-[#f59e0b]">~</span>
                <span className="text-[#8b9ab0]">$ </span>
                <span>{line.text}</span>
              </div>
            );
          }
          const color =
            line.kind === 'ok'
              ? 'text-emerald-300'
              : line.kind === 'amber'
                ? 'text-amber-300'
                : line.kind === 'muted'
                  ? 'text-[#8b9ab0]'
                  : 'text-[#d3dce6]';
          return (
            <div key={line.id} className={`${color} whitespace-pre-wrap break-words`}>
              {line.text}
            </div>
          );
        })}
      </div>

      {/* Prompt input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 py-2.5 border-t border-white/[0.1] bg-white/[0.025]"
      >
        <span className="font-mono text-[12.5px] text-emerald-400 shrink-0">$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="try tour, help, or Tab to autocomplete..."
          aria-label="Interactive portfolio terminal input"
          className="w-full bg-transparent font-mono text-[12.5px] text-[#e8edf2] placeholder-[#6f8094] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="text-[#8b9ab0] hover:text-[#f59e0b] transition-colors shrink-0 cursor-pointer"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Quick command chips */}
      <div className="flex flex-wrap gap-1.5 px-4 py-2.5 border-t border-white/[0.08] bg-white/[0.02]">
        {COMMAND_LIST.map((cmd) => {
          const isTour = cmd === 'tour';
          return (
            <button
              key={cmd}
              type="button"
              disabled={isTour && tourRunning}
              onClick={(e) => {
                e.stopPropagation();
                void execute(cmd);
              }}
              className={`font-mono text-[10.5px] px-2 py-1 rounded-md border transition-colors cursor-pointer disabled:opacity-50 ${
                isTour
                  ? 'border-[#f59e0b]/45 bg-[#f59e0b]/12 text-[#fde68a] hover:bg-[#f59e0b]/22'
                  : 'border-white/[0.1] bg-white/[0.03] text-[#a9b7c6] hover:text-[#fef3c7] hover:border-[#f59e0b]/45 hover:bg-[#f59e0b]/10'
              }`}
            >
              {isTour ? (tourRunning ? 'running...' : '▶ tour') : cmd}
            </button>
          );
        })}
      </div>
    </div>
  );
}
