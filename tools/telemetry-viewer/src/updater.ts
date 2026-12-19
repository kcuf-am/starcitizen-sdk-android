const REPO_OWNER = "YOUR_GITHUB_USER";
const REPO_NAME = "starcitizen-sdk-android";
const CURRENT_VERSION = "0.2.0"; // Match Cargo.toml / tauri.conf.json

function normalizeVersion(tag: string): number[] {
  return tag
    .replace(/^v/i, "")
    .split("-")[0]
    .split(".")
    .map((n) => parseInt(n, 10) || 0);
}

function isNewerVersion(latestTag: string, current: string): boolean {
  const a = normalizeVersion(latestTag);
  const b = normalizeVersion(current);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff > 0;
  }
  return false;
}

export async function checkForUpdates(notify: (msg: string) => void): Promise<void> {
  notify("Checking GitHub releases...");
  const res = await fetch(
    `https://api.github.com/repos/kcuf-am/starcitizen-sdk-android/releases/latest`,
    { headers: { Accept: "application/vnd.github+json" } }
  );
  if (!res.ok) {
    notify(`Update check failed (${res.status})`);
    return;
  }

  const release = await res.json();
  const latestTag: string = release.tag_name ?? "";
  if (!latestTag || !isNewerVersion(latestTag, CURRENT_VERSION)) {
    notify(`Up to date (v${CURRENT_VERSION})`);
    return;
  }

  const apkAsset = Array.isArray(release.assets)
    ? release.assets.find((asset: { name?: string; browser_download_url?: string }) =>
        asset.name?.endsWith(".apk")
      )
    : undefined;
  const targetUrl: string = apkAsset?.browser_download_url ?? release.html_url;

  notify(`Update ${latestTag} available — opening download...`);
  window.open(targetUrl, "_blank", "noopener,noreferrer");
}
