import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const USERNAME = process.env.GITHUB_USERNAME || 'Sahil12524';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const NEXUS_API_KEY = process.env.NEXUS_API_KEY || '';
// Optional comma-separated list like "gtavicecity:1234,gtavicecity:5678"
const NEXUS_MOD_IDS = process.env.NEXUS_MOD_IDS || '';

const TRACKED_REPOS = [
  'MailBridge',
  'pihole-doh-wireguard',
  'GTAVC-Classic-ModernFixes',
  'GTAVC-Classic-ModernTrainer',
  'Minecraft-Launch-Script-VB-WinForms',
  'CopyQ-Clipboard-Sanitizer',
  'C_Tutorial',
  'Cpp_Tutorial',
  'nasm-x86_64-windows-cheatsheets',
];

const RELEASE_REPOS = [
  'GTAVC-Classic-ModernFixes',
  'GTAVC-Classic-ModernTrainer',
  'Minecraft-Launch-Script-VB-WinForms',
  'CopyQ-Clipboard-Sanitizer',
  'MailBridge',
  'pihole-doh-wireguard',
];

const OUT_PATH = path.resolve('public/data/metrics.json');

async function ghJson(endpoint) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'sahilbhandari-portfolio-sync',
  };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${endpoint}`, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${endpoint} failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

async function fetchNexusMods(previousNexus) {
  if (!NEXUS_API_KEY || !NEXUS_MOD_IDS.trim()) {
    return (
      previousNexus || {
        configured: false,
        profileUrl: 'https://www.nexusmods.com/profile/Sahil12524/mods',
        totalDownloads: null,
        totalEndorsements: null,
        mods: {},
      }
    );
  }

  const pairs = NEXUS_MOD_IDS.split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const mods = {};
  let totalDownloads = 0;
  let totalEndorsements = 0;

  for (const pair of pairs) {
    const [game, id] = pair.split(':').map((s) => s.trim());
    if (!game || !id) continue;
    const res = await fetch(`https://api.nexusmods.com/v1/games/${game}/mods/${id}.json`, {
      headers: {
        apikey: NEXUS_API_KEY,
        'User-Agent': 'sahilbhandari-portfolio-sync',
      },
    });
    if (!res.ok) {
      console.warn(`Nexus Mods ${pair} failed: ${res.status}`);
      continue;
    }
    const data = await res.json();
    const downloads = Number(data.mod_downloads || 0);
    const endorsements = Number(data.endorsement_count || 0);
    totalDownloads += downloads;
    totalEndorsements += endorsements;
    mods[pair] = {
      name: data.name,
      version: data.version,
      downloads,
      endorsements,
      updatedAt: data.updated_time || null,
    };
  }

  return {
    configured: Object.keys(mods).length > 0,
    profileUrl: 'https://www.nexusmods.com/profile/Sahil12524/mods',
    totalDownloads: Object.keys(mods).length > 0 ? totalDownloads : null,
    totalEndorsements: Object.keys(mods).length > 0 ? totalEndorsements : null,
    mods,
  };
}

async function main() {
  let previous = null;
  try {
    previous = JSON.parse(await readFile(OUT_PATH, 'utf8'));
  } catch {
    previous = null;
  }

  const [user, allRepos] = await Promise.all([
    ghJson(`/users/${USERNAME}`),
    ghJson(`/users/${USERNAME}/repos?per_page=100&type=owner`),
  ]);

  const totalStars = allRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = allRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const repoMap = {};
  for (const name of TRACKED_REPOS) {
    const found = allRepos.find((r) => r.name.toLowerCase() === name.toLowerCase());
    repoMap[name] = {
      stars: found?.stargazers_count ?? 0,
      forks: found?.forks_count ?? 0,
      openIssues: found?.open_issues_count ?? 0,
      downloads: 0,
      latestTag: null,
      releasesCount: 0,
      pushedAt: found?.pushed_at ?? null,
    };
  }

  let totalDownloads = 0;
  for (const name of RELEASE_REPOS) {
    try {
      const releases = await ghJson(`/repos/${USERNAME}/${name}/releases?per_page=100`);
      const published = releases.filter((r) => !r.draft && !r.prerelease);
      const downloads = published.reduce(
        (sum, rel) => sum + (rel.assets || []).reduce((a, asset) => a + (asset.download_count || 0), 0),
        0
      );
      published.sort((a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime());
      repoMap[name].downloads = downloads;
      repoMap[name].releasesCount = published.length;
      repoMap[name].latestTag = published[0]?.tag_name ?? null;
      totalDownloads += downloads;
    } catch (err) {
      console.warn(`Could not fetch releases for ${name}:`, err.message);
    }
  }

  const nexusMods = await fetchNexusMods(previous?.nexusMods);

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'github-actions',
    profile: {
      publicRepos: user.public_repos ?? allRepos.length,
      followers: user.followers ?? 0,
      totalStars,
      totalForks,
      totalDownloads,
    },
    repos: repoMap,
    nexusMods,
  };

  await mkdir(path.dirname(OUT_PATH), { recursive: true });
  await writeFile(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Synced metrics to ${OUT_PATH}: ${totalStars} stars, ${totalForks} forks, ${totalDownloads} downloads`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
