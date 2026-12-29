import { useState } from 'react';
import { Check, Copy, Eye, EyeOff, Globe, Loader2, Shield } from 'lucide-react';

interface IpResult {
  ip: string;
  version: 'IPv4' | 'IPv6';
}

function detectVersion(ip: string): 'IPv4' | 'IPv6' {
  return ip.includes(':') ? 'IPv6' : 'IPv4';
}

async function fetchVisitorIp(): Promise<IpResult> {
  const endpoints = ['https://api64.ipify.org?format=json', 'https://api.ipify.org?format=json'];
  let lastError: unknown = null;

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { ip?: string };
      if (data.ip) {
        return { ip: data.ip, version: detectVersion(data.ip) };
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Could not resolve public IP');
}

export function VisitorIpCard() {
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IpResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleReveal = async () => {
    if (revealed) {
      setRevealed(false);
      return;
    }
    setRevealed(true);
    if (result) return; // reuse already-fetched IP

    setLoading(true);
    setError(null);
    try {
      const data = await fetchVisitorIp();
      setResult(data);
    } catch {
      setError('Blocked or offline');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.ip);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = result.ip;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="glass rounded-2xl px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-[#38bdf8] shrink-0">
          <Globe className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a9b7c6]">
              Your Public IP
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[#9fb0c2]">
              <Shield className="w-2.5 h-2.5 text-emerald-400" />
              opt-in
            </span>
          </div>

          <div className="mt-0.5 font-mono text-sm sm:text-[15px] text-[#f0f4f8] flex items-center gap-2 truncate">
            {!revealed ? (
              <span className="tracking-widest text-[#8b9ab0] select-none">
                •••.•••.•••.•••
              </span>
            ) : loading ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#fde68a]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Resolving via ipify...
              </span>
            ) : error ? (
              <span className="text-xs text-rose-300">{error}</span>
            ) : result ? (
              <>
                <span className="font-semibold text-emerald-300 truncate">{result.ip}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 shrink-0">
                  {result.version}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {revealed && result && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] text-[#d3dce6] hover:text-[#fde68a] hover:border-[#f59e0b]/40 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleReveal}
          className={`inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
            revealed
              ? 'border-white/[0.14] bg-white/[0.05] text-[#d3dce6] hover:border-white/25'
              : 'border-[#38bdf8]/40 bg-[#38bdf8]/12 text-[#bae6fd] hover:bg-[#38bdf8]/20'
          }`}
        >
          {revealed ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hide IP</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Reveal my IP</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
