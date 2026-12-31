export type ProjectCategory = 'all' | 'infrastructure' | 'systems' | 'tools';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  period: string;
  status: 'Active' | 'Production' | 'Open Source' | 'Ongoing';
  summary: string;
  highlights: string[];
  stack: string[];
  /** GitHub repository names tracked for live stars, forks, downloads, and latest release tags */
  repos: string[];
  links: ProjectLink[];
}

export interface SkillGroup {
  id: string;
  path: string;
  title: string;
  description: string;
  items: string[];
}

export interface TimelineItem {
  id: string;
  kind: 'experience' | 'education';
  title: string;
  organization: string;
  location: string;
  period: string;
  badge: string;
  details: string[];
}

export const PROFILE = {
  fullName: 'Sahil Bhandari',
  shortName: 'Sahil Bhandari',
  role: 'Linux System Administrator',
  tagline: 'Cloud & Network Infrastructure',
  location: 'Mumbai, India',
  timezone: 'Asia/Kolkata',
  phone: '+91 79774 60287',
  phoneHref: 'tel:+917977460287',
  email: 'sahil@sahilbhandari.uk',
  domain: 'sahilbhandari.uk',
  githubHandle: 'Sahil12524',
  githubUrl: 'https://github.com/Sahil12524',
  linkedinHandle: 'in/sahil12524',
  linkedinUrl: 'https://www.linkedin.com/in/sahil12524/',
  youtubeHandle: '@Sahil_Bhandari',
  youtubeUrl: 'https://www.youtube.com/@Sahil_Bhandari',
  nexusModsHandle: 'Sahil12524',
  nexusModsUrl: 'https://www.nexusmods.com/profile/Sahil12524/mods',
  googlePlayUrl: 'https://play.google.com/store/apps/dev?id=8461621684600066533',
  discordUrl: 'https://discord.com/invite/rgJrCWfQ9u',
  discordProfileUrl: 'https://discord.com/users/565472649539485696',
  razorpayUrl: 'https://razorpay.me/@Sahil12524',
  steamUrl: 'https://steamcommunity.com/id/Sahil_Bhandari/',
  steamCuratorUrl: 'https://store.steampowered.com/curator/45285108/',
  instagramUrl: 'https://www.instagram.com/___sahil_bhandari___/',
  instagramHandle: '@___sahil_bhandari___',
  orcidUrl: 'https://orcid.org/0009-0004-4776-0776',
  summary:
    'I’m Sahil Bhandari (Sahil12524) — I build, secure, and operate self-hosted Linux and cloud infrastructure, from OCI ARM64 VPS stacks and decoupled Postfix/Dovecot mail pipelines to Keepalived DNS failover and automated TLS renewals. Backed by a Computer Engineering diploma, ongoing B.Sc. IT studies, and a low-level C++/x86-64 debugging mindset.',
};

export const ENGINEERING_WINS = [
  {
    id: 'tls-incident',
    code: 'INC-01',
    title: 'Live TLS Expiry → Automated',
    outcome:
      'Diagnosed a real certificate expiry on MailBridge, then engineered Bash and systemd timer hooks to sync renewed Let’s Encrypt certs and reload Postfix and Caddy automatically.',
    tag: 'systemd · Incident Fix',
  },
  {
    id: 'port-25',
    code: 'NET-02',
    title: 'Cloud Port-25 Block Bypassed',
    outcome:
      'Worked around Oracle Cloud’s outbound port-25 restriction by pairing Cloudflare Email Routing (inbound) with OCI Email Delivery (relay), enforcing SPF, DKIM, and DMARC with zero VPS mailbox storage.',
    tag: 'SMTP · Deliverability',
  },
  {
    id: 'safe-ops',
    code: 'SEC-03',
    title: 'Safe-by-Default Ops Tooling',
    outcome:
      'Wrote a read-only Bash audit script to check Keepalived (VRRP) node roles without risking state changes, and built CopyQ Clipboard Sanitizer to redact credentials before pasting logs.',
    tag: 'Bash · Security Hygiene',
  },
  {
    id: 'cross-layer',
    code: 'SYS-04',
    title: 'Cross-Layer Root-Cause Debugging',
    outcome:
      'Combines Linux administration with C++, x86-64 NASM, and x64dbg debugging — shipping versioned open-source releases with active maintenance and real user adoption.',
    tag: 'C++ · x86-64 · Linux',
  },
];

export const SERVICES = [
  {
    id: 'linux-cloud',
    title: 'Linux & Cloud VPS Admin',
    description:
      'Provisioning, hardening, Docker Compose deployments, systemd automation, and monitoring on Ubuntu ARM64 and OCI.',
    tags: ['OCI ARM64', 'Docker', 'Bash / systemd'],
  },
  {
    id: 'mail-dns',
    title: 'Mail, DNS & TLS Reliability',
    description:
      'Custom-domain SMTP pipelines, SPF/DKIM/DMARC alignment, Cloudflare routing, Caddy reverse proxies, and automated TLS renewal.',
    tags: ['Postfix / Dovecot', 'DNS / WireGuard', 'Keepalived HA'],
  },
  {
    id: 'it-support',
    title: 'IT Support & Root-Cause Fixes',
    description:
      'Remote and on-site diagnostics for hardware, OS, and networking failures — clean installs, zero-loss partitioning, and VM-tested fixes.',
    tags: ['Diagnostics', 'VM Sandboxing', 'Windows / Linux'],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'mailbridge',
    code: 'SVC-01',
    title: 'MailBridge',
    subtitle: 'Custom-Domain Email Infrastructure',
    category: 'infrastructure',
    period: '2026',
    status: 'Production',
    summary:
      'Decoupled custom-domain mail pipeline running on an OCI ARM64 VPS — delivering authenticated SMTP submission and TLS without mailbox hosting, IMAP storage, or Google Workspace.',
    highlights: [
      'Engineered SMTP submission (port 587/STARTTLS) with Postfix and Dovecot SASL auth backed by MariaDB and PostfixAdmin, offloading mailbox storage to Gmail.',
      'Bypassed Oracle Cloud outbound port-25 restrictions by pairing Cloudflare Email Routing (inbound) with OCI Email Delivery (outbound relay).',
      'Configured strict SPF, DKIM, DMARC, and custom Return-Path records for reliable sender alignment and deliverability.',
      'Automated Let’s Encrypt certificate renewals and Postfix/Caddy reload hooks via Bash scripts and systemd timers after diagnosing a live certificate expiry.',
    ],
    stack: ['Ubuntu ARM64', 'Postfix', 'Dovecot', 'MariaDB', 'Caddy', 'OCI Relay'],
    repos: ['MailBridge'],
    links: [{ label: 'MailBridge Repo', url: 'https://github.com/Sahil12524/MailBridge' }],
  },
  {
    id: 'pihole-stack',
    code: 'NET-02',
    title: 'pihole-doh-wireguard',
    subtitle: 'Self-Hosted Encrypted DNS & VPN Privacy Stack',
    category: 'infrastructure',
    period: 'Open Source',
    status: 'Open Source',
    summary:
      'My most-starred open-source repository — a lightweight Docker stack combining Pi-hole ad/tracker blocking, Cloudflared DNS-over-HTTPS, and WireGuard VPN (wg-easy), tuned for small 2-core / 4 GB hosts.',
    highlights: [
      'Routes remote mobile and laptop traffic securely through encrypted DoH upstream DNS and WireGuard (UDP 51820).',
      'Includes an optional Bash + systemd power-saver controller that pauses containers when offline and resumes instantly.',
    ],
    stack: ['Docker Compose', 'Pi-hole', 'Cloudflared DoH', 'WireGuard', 'systemd', 'Bash'],
    repos: ['pihole-doh-wireguard'],
    links: [{ label: 'pihole-doh-wireguard', url: 'https://github.com/Sahil12524/pihole-doh-wireguard' }],
  },
  {
    id: 'homelab',
    code: 'INF-03',
    title: 'OCI Cloud & HA Home Lab',
    subtitle: 'ARM64 Self-Hosted Stack, Keepalived & Remote Access',
    category: 'infrastructure',
    period: 'Ongoing',
    status: 'Ongoing',
    summary:
      'Personal cloud services, High-Availability DNS failover cluster, and long-distance remote access spanning Oracle Cloud ARM64 compute and home-lab hardware.',
    highlights: [
      'Operate a Docker Compose stack on OCI ARM64 (Nextcloud, Vaultwarden, Termix) fronted by Caddy reverse proxy and Cloudflare DNS.',
      'Configured Keepalived (VRRP) DNS failover and wrote a read-only Bash audit script to safely inspect node roles and routing.',
      'Engineered Wake-on-LAN/WAN and Parsec tunneling to stream low-latency 60 FPS desktop sessions from a server 104 km away.',
    ],
    stack: ['OCI ARM64', 'Docker', 'Keepalived', 'Nextcloud', 'Caddy', 'Parsec'],
    repos: [],
    links: [{ label: 'GitHub Profile', url: 'https://github.com/Sahil12524' }],
  },
  {
    id: 'gtavc-mods',
    code: 'SYS-04',
    title: 'GTA: Vice City ModernFixes & ModernTrainer',
    subtitle: 'C++ Reverse-Engineered Engine Mods',
    category: 'systems',
    period: '2026',
    status: 'Open Source',
    summary:
      'Two C++ runtime mod packages (d3d8.dll drop-in and .asi plugin) modernizing classic GTA: Vice City (PC v1.0) with high-refresh-rate physics fixes, input fixes, and an in-game Dear ImGui trainer.',
    highlights: [
      'Shipped ModernFixes (d3d8.dll) restoring original physics at high refresh rates alongside widescreen, mouse, quick-save, interior, and drive-by fixes.',
      'Built ModernTrainer (.asi) using Dear ImGui with fly mode, vehicle spawner, native cheats, and bindable hotkeys.',
      'Published and maintained live versioned releases on both GitHub Releases and Nexus Mods with crash debugging and regression verification.',
    ],
    stack: ['C++', 'd3d8.dll', '.asi', 'Dear ImGui', 'x64dbg', 'Nexus Mods'],
    repos: ['GTAVC-Classic-ModernFixes', 'GTAVC-Classic-ModernTrainer'],
    links: [
      { label: 'ModernFixes', url: 'https://github.com/Sahil12524/GTAVC-Classic-ModernFixes' },
      { label: 'ModernTrainer', url: 'https://github.com/Sahil12524/GTAVC-Classic-ModernTrainer' },
      { label: 'Nexus Mods', url: 'https://www.nexusmods.com/profile/Sahil12524/mods' },
    ],
  },
  {
    id: 'minecraft-utility',
    code: 'TOL-05',
    title: 'Minecraft Automation Utility',
    subtitle: 'Windows Environment Provisioning Tool',
    category: 'tools',
    period: 'Open Source',
    status: 'Open Source',
    summary:
      'Lightweight Windows desktop automation utility for provisioning and launching environments, maintained with versioned GitHub Releases and community-reported bug fixes.',
    highlights: [
      'Built in VB.NET with WinForms to streamline repeatable Windows setup steps into a single packaged executable.',
      'Actively downloaded through GitHub Releases with version control and community issue triage across multiple iterations.',
    ],
    stack: ['VB.NET', 'WinForms', '.NET', 'Windows', 'GitHub Releases'],
    repos: ['Minecraft-Launch-Script-VB-WinForms'],
    links: [{ label: 'Minecraft Utility Repo', url: 'https://github.com/Sahil12524/Minecraft-Launch-Script-VB-WinForms' }],
  },
  {
    id: 'copyq-sanitizer',
    code: 'SEC-06',
    title: 'CopyQ Clipboard Sanitizer',
    subtitle: 'On-Demand Secret & PII Redaction Command',
    category: 'tools',
    period: '2026',
    status: 'Active',
    summary:
      'Interactive CopyQ command that inspects copied terminal logs, configs, and JSON snippets for credentials and private network identifiers before pasting.',
    highlights: [
      'Designed deliberately as a manual, preview-first tool so operators choose categories, action rules, and confirm redactions before the clipboard changes.',
      'Handles structured data, API examples, support logs, and private LAN identifiers to reduce accidental credential leaks during troubleshooting.',
    ],
    stack: ['JavaScript', 'CopyQ', 'Regex', 'Security Hygiene', 'Windows'],
    repos: ['CopyQ-Clipboard-Sanitizer'],
    links: [{ label: 'CopyQ Sanitizer Repo', url: 'https://github.com/Sahil12524/CopyQ-Clipboard-Sanitizer' }],
  },
  {
    id: 'low-level-labs',
    code: 'ASM-07',
    title: 'Systems & x86-64 Assembly Labs',
    subtitle: 'Open-Source C, C++ & NASM References',
    category: 'systems',
    period: 'Ongoing',
    status: 'Open Source',
    summary:
      'Structured tutorials, Windows x86-64 NASM cheatsheets, and low-level Win32/C/C++ learning repositories complementing my YouTube walkthroughs.',
    highlights: [
      'Authored concise C programming revisions, C++ & Win32 assembly guides (MSYS2 + NASM), and reference cheatsheets.',
      'Covers calling conventions, registers, debugging workflows, and fundamentals that directly reinforce root-cause systems troubleshooting.',
    ],
    stack: ['x86-64 NASM', 'C', 'C++', 'Win32 API', 'MSYS2', 'x64dbg'],
    repos: ['C_Tutorial', 'Cpp_Tutorial', 'nasm-x86_64-windows-cheatsheets'],
    links: [
      { label: 'C_Tutorial', url: 'https://github.com/Sahil12524/C_Tutorial' },
      { label: 'Cpp_Tutorial', url: 'https://github.com/Sahil12524/Cpp_Tutorial' },
      { label: 'NASM Cheatsheets', url: 'https://github.com/Sahil12524/nasm-x86_64-windows-cheatsheets' },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'cloud',
    path: '/etc/stack/cloud.conf',
    title: 'Cloud & Virtualization',
    description: 'Provisioning ARM64 compute, container workloads, and isolated test VMs.',
    items: ['Oracle Cloud Infrastructure (OCI)', 'Virtual Machines (VMs)', 'Docker', 'Docker Compose'],
  },
  {
    id: 'os',
    path: '/etc/stack/linux.conf',
    title: 'OS & Linux Admin',
    description: 'Clean provisioning, non-destructive partitioning, service lifecycle, and automation.',
    items: [
      'Ubuntu Server (ARM64)',
      'Linux Mint',
      'Windows',
      'OS Provisioning',
      'Disk Partitioning',
      'systemd & Timers',
      'Bash Scripting',
    ],
  },
  {
    id: 'networking',
    path: '/etc/stack/network.conf',
    title: 'Networking & Security',
    description: 'Encrypted DNS, VPN routing, reverse proxies, TLS lifecycle, and failover.',
    items: [
      'TCP/IP',
      'DNS (Pi-hole, DoH)',
      'WireGuard VPN',
      'Keepalived / VRRP (HA)',
      'Caddy Reverse Proxy',
      'Cloudflare',
      'TLS / SSL',
      'SPF / DKIM / DMARC',
    ],
  },
  {
    id: 'mail',
    path: '/etc/stack/mail.conf',
    title: 'Mail Servers',
    description: 'Decoupled SMTP submission pipelines, SASL authentication, and SQL-backed admin.',
    items: ['Postfix', 'Dovecot (SASL)', 'PostfixAdmin', 'MariaDB / SQL', 'OCI Email Delivery'],
  },
  {
    id: 'programming',
    path: '/etc/stack/dev.conf',
    title: 'Programming & Tooling',
    description: 'Systems languages, scripting, debugging, and daily operator tools.',
    items: ['C', 'C++', 'x86-64 Assembly (NASM)', 'Python', 'Java', 'VB.NET', 'Git / GitHub', 'TeamViewer', 'Vim'],
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    id: 'freelance-it',
    kind: 'experience',
    title: 'Freelance IT Support Technician',
    organization: 'Independent',
    location: 'Mumbai, India',
    period: 'Ongoing',
    badge: 'ACTIVE',
    details: [
      'Diagnose and resolve hardware failures, OS corruption, and network issues remotely and on-site down to root cause.',
      'Execute clean Windows and Linux installations and disk partitioning with zero data loss.',
      'Apply disciplined change safety by sandboxing and validating fixes inside VMs before touching client systems.',
    ],
  },
  {
    id: 'bsc-it',
    kind: 'education',
    title: 'B.Sc. in Information Technology (Pursuing)',
    organization: 'Ramanand Arya D.A.V. College, University of Mumbai',
    location: 'Mumbai, India',
    period: '2025 — Present',
    badge: 'PURSUING',
    details: ['Admitted via Direct Second Year entry following completion of the Diploma in Computer Engineering.'],
  },
  {
    id: 'diploma',
    kind: 'education',
    title: 'Post S.S.C. Diploma in Computer Engineering',
    organization: 'Vidyalankar Polytechnic',
    location: 'Mumbai, India',
    period: '2019 — 2022',
    badge: 'COMPLETED',
    details: ['Completed in a single attempt (regular mode), Vidyalankar Polytechnic, Mumbai.'],
  },
];

export const COMMUNITY = [
  {
    id: 'github',
    title: 'GitHub Open Source',
    handle: 'github.com/Sahil12524',
    url: 'https://github.com/Sahil12524',
    description:
      'Public repositories with versioned releases, automated workflows, changelogs, and upstream bug reports.',
    tags: ['Live Metrics', 'Versioned Releases', 'Upstream Reports'],
  },
  {
    id: 'linkedin',
    title: 'LinkedIn Profile',
    handle: 'linkedin.com/in/sahil12524',
    url: 'https://www.linkedin.com/in/sahil12524/',
    description:
      'Connect for Junior Linux System Administrator, Cloud/Infrastructure Support, and IT Operations opportunities.',
    tags: ['Connect', 'Mumbai, IN', 'Open to Work'],
  },
  {
    id: 'playstore',
    title: 'Google Play Developer',
    handle: 'play.google.com/store/apps/dev',
    url: 'https://play.google.com/store/apps/dev?id=8461621684600066533',
    description:
      'Published Android apps shipped end-to-end on the Google Play Store alongside open-source source repositories.',
    tags: ['Android', 'Java / XML', 'Published Apps'],
  },
  {
    id: 'youtube',
    title: 'YouTube Tutorials',
    handle: '@Sahil_Bhandari',
    url: 'https://www.youtube.com/@Sahil_Bhandari',
    description:
      'Educational walkthroughs covering x64dbg reverse engineering, x86-64 NASM assembly, and Packet Tracer routing.',
    tags: ['x64dbg', 'x86-64 NASM', 'Packet Tracer'],
  },
  {
    id: 'nexusmods',
    title: 'Nexus Mods Author',
    handle: 'nexusmods.com/profile/Sahil12524',
    url: 'https://www.nexusmods.com/profile/Sahil12524/mods',
    description:
      'Published C++ engine fixes and trainer packages for classic GTA: Vice City (PC v1.0) with community support.',
    tags: ['ModernFixes', 'ModernTrainer', 'C++ Mods'],
  },
  {
    id: 'discord',
    title: 'Discord Community',
    handle: 'discord.com/invite/rgJrCWfQ9u',
    url: 'https://discord.com/invite/rgJrCWfQ9u',
    description:
      'Join for tech discussions, mod release updates, troubleshooting help, and quick community feedback.',
    tags: ['Community', 'Support', 'Updates'],
  },
];

export const ELSEWHERE_LINKS = [
  {
    id: 'razorpay',
    label: 'Support / Donate',
    note: 'Support my open-source & mod work via Razorpay',
    url: 'https://razorpay.me/@Sahil12524',
  },
  {
    id: 'orcid',
    label: 'ORCID',
    note: '0009-0004-4776-0776',
    url: 'https://orcid.org/0009-0004-4776-0776',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    note: '@___sahil_bhandari___',
    url: 'https://www.instagram.com/___sahil_bhandari___/',
  },
  {
    id: 'steam',
    label: 'Steam Profile',
    note: 'Personal gaming profile',
    url: 'https://steamcommunity.com/id/Sahil_Bhandari/',
  },
  {
    id: 'steam-curator',
    label: 'Steam Curator',
    note: 'Curated game picks',
    url: 'https://store.steampowered.com/curator/45285108/',
  },
];
