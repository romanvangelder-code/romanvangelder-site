// Zet een kunstwerk op "verkocht" door het bestand in GitHub aan te passen.
// Vercel bouwt de site daarna automatisch opnieuw (± 1 minuut).
// Nodig in Vercel: GITHUB_TOKEN (fine-grained token met Contents: read & write) en GITHUB_REPO (bijv. romanvangelder-code/romanvangelder-site).
export async function markSold(handles: string[], orderRef: string) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';
  if (!token || !repo) {
    console.warn('GITHUB_TOKEN/GITHUB_REPO ontbreekt; werken niet automatisch op verkocht gezet', handles);
    return [];
  }
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  const changed: string[] = [];
  for (const h of handles) {
    if (!/^[a-z0-9-]+$/.test(h)) continue;
    const url = `https://api.github.com/repos/${repo}/contents/content/artworks/${h}.md`;
    const res = await fetch(`${url}?ref=${branch}`, { headers, cache: 'no-store' });
    if (!res.ok) { console.error('GitHub read failed', h, res.status); continue; }
    const file = await res.json();
    const text = Buffer.from(file.content, 'base64').toString('utf8');
    if (/^status:\s*"?sold"?\s*$/m.test(text)) continue;
    const next = text.replace(/^status:.*$/m, 'status: "sold"');
    const put = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ message: `Verkocht: ${h} (bestelling ${orderRef})`, content: Buffer.from(next).toString('base64'), sha: file.sha, branch }),
    });
    if (put.ok) changed.push(h);
    else console.error('GitHub write failed', h, put.status, await put.text());
  }
  return changed;
}
