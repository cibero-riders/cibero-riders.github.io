const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const path = require('node:path').posix;
const { setTimeout: delay } = require('node:timers/promises');

const origin = 'https://cibero.delivery';
// Initial notification accepted by IndexNow in run 49917450460 (HTTP 202).
const initial = '963fd943c1feade6d4e6438ce0449d196d74db81';
const artifactPrefix = 'indexnow-checkpoint-';
const keyFile = '78bfe79e3a2ade167806e31788f02a52.txt';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const safeRoute = /^\/(?:[a-z0-9-]+\/)*$/;
const resource = /\.(?:css|js|json|html|png|jpe?g|webp|svg|ico|avif|gif|woff2?|mp4)$/i;

function snapshot(revision) {
  const blobs = new Map(git('ls-tree', '-r', '--full-tree', revision).split('\n').map(line => {
    const [, hash, file] = line.match(/^\d+ blob ([\da-f]+)\t(.+)$/) || [];
    return [file, hash];
  }));
  const source = new Map();
  function contents(file) {
    if (!source.has(file)) source.set(file, git('show', revision + ':' + file));
    return source.get(file);
  }
  const routes = new Map();
  for (const [, location] of contents('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(location);
    if (url.origin !== origin || !safeRoute.test(url.pathname) || url.href !== location ||
        /(?:^|\/)(?:admin|hub|subfleethub|ticket|tickete|inregistrare|locuri|onboarding|statistici|reach|[^/]*preview)(?:\/|$)/i.test(url.pathname)) {
      throw new Error('Unexpected non-public sitemap URL: ' + location);
    }
    const file = url.pathname.slice(1) + 'index.html';
    const html = contents(file);
    if (!html.includes('rel="canonical" href="' + location + '"') || /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) {
      throw new Error('Sitemap URL is not canonical and indexable: ' + location);
    }

    const dependencies = new Set();
    function visit(file) {
      if (dependencies.has(file)) return;
      dependencies.add(file);
      if (!blobs.has(file) || !/\.(html|css|js)$/i.test(file)) return;
      // Follow local scripts, styles, images, srcset candidates, CSS URLs and literal fetches.
      for (const [, ref] of contents(file).matchAll(/(?:["'\x60(]|\s)((?:(?:https:\/\/cibero\.delivery)?\/|\.\.?\/)?[\w./@%-]+\.(?:css|js|json|html|png|jpe?g|webp|svg|ico|avif|gif|woff2?|mp4))(?=[?"'\x60)\s,#])/gi)) {
        const url = new URL(ref, origin + '/' + file);
        const child = decodeURIComponent(url.pathname.slice(1));
        if (url.origin !== origin || !resource.test(child) || !blobs.has(child)) continue;
        // A link to a different canonical page is navigation, not embedded content.
        if (child.endsWith('index.html') && path.basename(child) === 'index.html') continue;
        visit(child);
      }
    }
    visit(file);
    const hash = createHash('sha256');
    for (const dep of [...dependencies].sort()) hash.update(dep + ':' + blobs.get(dep) + '\n');
    routes.set(location, hash.digest('hex'));
  }
  if (!routes.size) throw new Error('No indexable routes in sitemap');
  return routes;
}

function changes(before, after) {
  return [...new Set([...before.keys(), ...after.keys()])].filter(url => before.get(url) !== after.get(url)).sort();
}

async function github(endpoint) {
  const response = await fetch('https://api.github.com/repos/' + process.env.GITHUB_REPOSITORY + endpoint, {
    headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error('GitHub API ' + response.status + ' on ' + endpoint);
  return response.json();
}

async function production() {
  const deployments = await github('/deployments?environment=github-pages&ref=main&per_page=20');
  for (const deployment of deployments) {
    if (deployment.environment !== 'github-pages' || deployment.ref !== 'main') continue;
    const [status] = await github('/deployments/' + deployment.id + '/statuses?per_page=1');
    if (status?.state === 'success' && status.environment_url === origin + '/') return { head: deployment.sha, deployments };
  }
  throw new Error('No confirmed production deployment');
}

async function submit(payload) {
  for (let attempt = 0; attempt < 4; attempt++) {
    let response;
    try {
      response = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload)
      });
    } catch (error) {
      if (attempt === 3) throw error;
    }
    if ([200, 202].includes(response?.status)) return response.status;
    if (response && response.status !== 429 && response.status < 500) {
      const reasons = { 400: 'invalid request', 403: 'key verification failed', 422: 'URL or key scope mismatch' };
      throw new Error('IndexNow ' + response.status + ': ' + (reasons[response.status] || 'unexpected response'));
    }
    if (attempt === 3) throw new Error('IndexNow remained unavailable: ' + response?.status);
    const retry = response?.headers.get('Retry-After');
    const retryMs = retry ? (/^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now()) : 0;
    if (retryMs > 30000) throw new Error('IndexNow requested a longer cooldown; the next scheduled run can retry');
    await delay(Math.max(1000 * 2 ** attempt, retryMs || 0));
  }
}

async function main() {
  const [mode, baseArg, headArg] = process.argv.slice(2);
  if (mode === '--dry-run' && baseArg && headArg) {
    const before = snapshot(baseArg);
    const after = baseArg === headArg ? before : snapshot(headArg);
    console.log(JSON.stringify(changes(before, after), null, 2));
    return;
  }
  if (!['--production', '--dry-run'].includes(mode)) throw new Error('Use --dry-run BASE HEAD or --production in GitHub Actions');
  const { head, deployments } = await production();
  let base = initial;
  for (const deployment of deployments) {
    if (deployment.sha === initial) break;
    const { artifacts } = await github('/actions/artifacts?per_page=20&name=' + artifactPrefix + deployment.sha);
    for (const artifact of artifacts) {
      if (artifact.expired || artifact.workflow_run?.head_branch !== 'main') continue;
      const run = await github('/actions/runs/' + artifact.workflow_run.id);
      if (run.path === '.github/workflows/indexnow.yml' && run.conclusion === 'success') {
        base = deployment.sha;
        break;
      }
    }
    if (base !== initial) break;
  }
  if (!/^[\da-f]{40}$/.test(base) || !/^[\da-f]{40}$/.test(head)) throw new Error('Invalid deployment revision');
  git('merge-base', '--is-ancestor', head, 'origin/main');
  git('merge-base', '--is-ancestor', base, head);
  const urls = base === head ? [] : changes(snapshot(base), snapshot(head));
  console.log(JSON.stringify({ base, head, urls }, null, 2));
  if (mode === '--dry-run' || base === head) return;
  if (urls.length) {
    const key = git('show', head + ':' + keyFile);
    if (!/^[a-f0-9]{32}$/.test(key)) throw new Error('Invalid IndexNow key format');
    const verification = 'https://cibero.delivery/' + key + '.txt';
    const check = await fetch(verification, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!check.ok || (await check.text()).trim() !== key) throw new Error('Public IndexNow key does not match');
    const status = await submit({ host: new URL(origin).host, key, keyLocation: verification, urlList: urls });
    console.log('IndexNow accepted ' + urls.length + ' URLs (HTTP ' + status + ').');
  }
  const fs = require('node:fs');
  fs.writeFileSync('indexnow-checkpoint.txt', head + '\n');
  fs.appendFileSync(process.env.GITHUB_OUTPUT, 'checkpoint=' + head + '\n');
}

module.exports = { snapshot, changes, submit };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
