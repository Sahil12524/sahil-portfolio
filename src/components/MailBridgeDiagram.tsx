import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Cloud, Database, Globe, Lock, Mail, Server, Shield } from 'lucide-react';
import { TiltCard } from './TiltCard';

type FlowMode = 'outbound' | 'inbound' | 'auth';

interface FlowStep {
  title: string;
  sub: string;
  detail: string;
  icon: typeof Mail;
  accent?: 'amber' | 'emerald' | 'neutral';
}

const FLOWS: Record<
  FlowMode,
  {
    label: string;
    badge: string;
    caption: string;
    steps: FlowStep[];
    notes: string[];
  }
> = {
  outbound: {
    label: 'Outbound SMTP',
    badge: 'Port 25 Bypass Solved',
    caption: 'Oracle Cloud blocks outbound port 25. Outgoing mail is submitted over 587/STARTTLS to Postfix and relayed via OCI Email Delivery.',
    steps: [
      {
        title: 'Gmail Send-As',
        sub: 'Primary UI',
        detail: 'Compose as sahil@sahilbhandari.uk',
        icon: Mail,
        accent: 'neutral',
      },
      {
        title: 'Postfix VPS',
        sub: '587 / STARTTLS',
        detail: 'Authenticated SMTP submission',
        icon: Server,
        accent: 'amber',
      },
      {
        title: 'OCI Email Delivery',
        sub: 'Relay Bypass',
        detail: 'DKIM-signed outbound relay',
        icon: Cloud,
        accent: 'emerald',
      },
      {
        title: 'Recipient MX',
        sub: 'SPF / DMARC Pass',
        detail: 'Aligned Return-Path delivery',
        icon: Globe,
        accent: 'neutral',
      },
    ],
    notes: [
      'Zero local mailbox storage or IMAP daemon required on the VPS.',
      'SPF, DKIM, DMARC, and custom Return-Path records enforce sender alignment.',
    ],
  },
  inbound: {
    label: 'Inbound Routing',
    badge: 'Zero Storage VPS',
    caption: 'Incoming mail never touches the VPS. Cloudflare Email Routing forwards verified custom-domain addresses straight into Gmail.',
    steps: [
      {
        title: 'Internet Sender',
        sub: 'SMTP Inbound',
        detail: 'Any mail to @sahilbhandari.uk',
        icon: Globe,
        accent: 'neutral',
      },
      {
        title: 'Cloudflare Routing',
        sub: 'Edge MX Records',
        detail: 'Zero-cost address forwarding',
        icon: Shield,
        accent: 'amber',
      },
      {
        title: 'Gmail Mailbox',
        sub: 'Storage & UI',
        detail: 'No local disk growth or backups',
        icon: Mail,
        accent: 'emerald',
      },
    ],
    notes: [
      'Supports role aliases (hello@, contact@, support@, postmaster@, abuse@).',
      'Keeps operational overhead and VPS attack surface minimal.',
    ],
  },
  auth: {
    label: 'Auth & TLS',
    badge: 'Automated Renewal',
    caption: 'Dovecot SASL verifies submission accounts against MariaDB while Caddy + systemd timers handle Let’s Encrypt renewals and Postfix reloads.',
    steps: [
      {
        title: 'Dovecot SASL',
        sub: 'SMTP Auth',
        detail: 'Verifies Gmail relay credentials',
        icon: Lock,
        accent: 'amber',
      },
      {
        title: 'MariaDB + Admin',
        sub: 'PostfixAdmin',
        detail: 'SQL-backed account management',
        icon: Database,
        accent: 'neutral',
      },
      {
        title: 'Caddy + systemd',
        sub: 'ACME Timer',
        detail: 'Auto-renews TLS & reloads Postfix',
        icon: CheckCircle2,
        accent: 'emerald',
      },
    ],
    notes: [
      'Added automated certificate sync + reload hooks after diagnosing a live expiry.',
      'HTTPS-protected administration interface fronted by Caddy.',
    ],
  },
};

export function MailBridgeDiagram() {
  const [mode, setMode] = useState<FlowMode>('outbound');
  const active = FLOWS[mode];

  return (
    <section id="architecture" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f59e0b] mb-2">
            // Featured Architecture · 2026
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#e8edf2]">
            MailBridge Mail Pipeline
          </h2>
          <p className="mt-2 text-[#93a1b1] max-w-2xl text-[15px] leading-relaxed">
            Custom-domain email infrastructure on an OCI ARM64 VPS using Postfix, Dovecot, MariaDB,
            Caddy, Cloudflare Email Routing, and OCI Email Delivery — with Gmail kept as the sole mailbox.
          </p>
        </div>

        <a
          href="https://github.com/Sahil12524/MailBridge"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-2 rounded-lg border border-white/12 bg-white/[0.03] text-[#e8edf2] hover:border-[#f59e0b]/45 hover:text-[#fde68a] transition-colors w-fit shrink-0"
        >
          <span>View MailBridge Repo</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="glass-strong rounded-3xl p-5 sm:p-7">
        {/* Flow mode tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#090c10] border border-white/[0.07]">
            {(['outbound', 'inbound', 'auth'] as FlowMode[]).map((key) => {
              const isSelected = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  className={`font-mono text-xs px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#f59e0b] text-[#0b0e11] font-semibold shadow-sm'
                      : 'text-[#93a1b1] hover:text-[#e8edf2]'
                  }`}
                >
                  {FLOWS[key].label}
                </button>
              );
            })}
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 status-pulse" />
            {active.badge}
          </span>
        </div>

        {/* Caption */}
        <p className="mt-5 text-sm text-[#c0cbd6] max-w-3xl leading-relaxed">{active.caption}</p>

        {/* Flow nodes */}
        <div
          className={`mt-7 grid gap-4 ${
            active.steps.length === 4 ? 'grid-cols-1 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {active.steps.map((step, idx) => {
            const Icon = step.icon;
            const ringColor =
              step.accent === 'amber'
                ? 'border-[#f59e0b]/40 bg-[#f59e0b]/[0.06]'
                : step.accent === 'emerald'
                  ? 'border-emerald-400/35 bg-emerald-400/[0.05]'
                  : 'border-white/[0.1] bg-[#0b0f14]';
            const iconColor =
              step.accent === 'amber'
                ? 'text-[#f59e0b]'
                : step.accent === 'emerald'
                  ? 'text-emerald-400'
                  : 'text-[#c0cbd6]';

            return (
              <div key={step.title} className="relative flex flex-col">
                <TiltCard maxTilt={2.5} className="h-full rounded-xl">
                  <div className={`h-full rounded-xl border p-4 backdrop-blur-md ${ringColor} transition-colors shadow-lg shadow-black/30`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 rounded-lg bg-black/40 border border-white/[0.1]">
                        <Icon className={`w-4 h-4 ${iconColor}`} />
                      </div>
                      <span className="font-mono text-[10.5px] text-[#8b9ab0]">0{idx + 1}</span>
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#f0f4f8]">{step.title}</h3>
                    <p className={`font-mono text-[11px] mt-0.5 ${iconColor}`}>{step.sub}</p>
                    <p className="text-xs text-[#a9b7c6] mt-2 leading-relaxed">{step.detail}</p>
                  </div>
                </TiltCard>

                {idx < active.steps.length - 1 && (
                  <div className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 items-center">
                    <span className="w-8 h-[2px] flow-beam rounded-full" />
                    <div className="absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#090d14] border border-white/[0.2] flex items-center justify-center text-[#f59e0b] shadow-md shadow-black/50">
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom engineering notes */}
        <div className="mt-7 pt-5 border-t border-white/[0.07] grid sm:grid-cols-2 gap-3">
          {active.notes.map((note) => (
            <div key={note} className="flex items-start gap-2.5 text-xs text-[#93a1b1] leading-relaxed">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
