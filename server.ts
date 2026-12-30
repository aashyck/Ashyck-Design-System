import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_RESPONSE_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 5000;
const MAX_REDIRECTS = 3;

function isPrivateIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const norm = ip.toLowerCase();
    if (norm === '::' || norm === '::1') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
    if (norm.startsWith('fe80:')) return true;
    if (norm.startsWith('::ffff:')) {
      return isPrivateIp(norm.slice('::ffff:'.length));
    }
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are permitted.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not permitted.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    throw new Error('Hostname is not allowed.');
  }

  if (net.isIP(hostname) !== 0) {
    if (isPrivateIp(hostname)) {
      throw new Error('Private or loopback IP addresses are not allowed.');
    }
    return parsed;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (records.length === 0) {
    throw new Error('Could not resolve hostname.');
  }
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error('Resolved address is not permitted.');
    }
  }

  return parsed;
}

async function safeFetchText(initialUrl: string, acceptHeader = 'text/html,application/json;q=0.9'): Promise<{
  finalUrl: string;
  contentType: string;
  text: string;
}> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertSafeExternalUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(safeUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'MuseSpaceMetadataInspector/1.0',
          Accept: acceptHeader,
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Redirect without destination.');
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    if (!response.ok) {
      throw new Error(`Upstream returned HTTP ${response.status}`);
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const reader = response.body?.getReader();
    if (!reader) {
      return { finalUrl: safeUrl.toString(), contentType, text: '' };
    }

    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > MAX_RESPONSE_BYTES) {
          chunks.push(value.subarray(0, Math.max(0, value.byteLength - (total - MAX_RESPONSE_BYTES))));
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }

    const decoder = new TextDecoder('utf-8');
    const text = chunks.map((c) => decoder.decode(c, { stream: true })).join('') + decoder.decode();
    return { finalUrl: safeUrl.toString(), contentType, text };
  }

  throw new Error('Too many redirects.');
}

function sanitizeText(raw: string | undefined, maxLen = 140): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLen);
}

function sanitizeThumbnailUrl(raw: string | undefined, baseUrl: string): string | undefined {
  if (!raw) return undefined;
  try {
    const resolved = new URL(raw, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return undefined;
    return resolved.toString();
  } catch {
    return undefined;
  }
}

function extractMeta(html: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  const pattern2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
    'i',
  );
  return html.match(pattern1)?.[1] ?? html.match(pattern2)?.[1];
}

function getOEmbedEndpoint(parsed: URL): string | null {
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const encoded = encodeURIComponent(parsed.toString());
  if (host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com') {
    return `https://www.youtube.com/oembed?url=${encoded}&format=json`;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    return `https://vimeo.com/api/oembed.json?url=${encoded}`;
  }
  if (host === 'tiktok.com' || host === 'vm.tiktok.com') {
    return `https://www.tiktok.com/oembed?url=${encoded}`;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/media-inspect', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length > 2048) {
      res.status(400).json({ ok: false, error: 'Please provide a valid http(s) URL.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = await assertSafeExternalUrl(rawUrl);
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'URL is not permitted.',
      });
      return;
    }

    const host = parsed.hostname.replace(/^www\./, '');
    const defaultQualities = [
      { value: '1080p', label: '1080p Full HD' },
      { value: '720p', label: '720p HD' },
    ];
    const defaultFormats = [
      { value: 'mp4', label: 'MP4 (H.264)' },
      { value: 'audio', label: 'Audio only (M4A)' },
    ];

    // 1. Try known public oEmbed endpoint first (YouTube, Vimeo, TikTok)
    const oembedUrl = getOEmbedEndpoint(parsed);
    if (oembedUrl) {
      try {
        const fetched = await safeFetchText(oembedUrl, 'application/json');
        const data = JSON.parse(fetched.text) as Record<string, unknown>;
        const title = sanitizeText(typeof data.title === 'string' ? data.title : undefined);
        if (title) {
          const provider = sanitizeText(typeof data.provider_name === 'string' ? data.provider_name : undefined) ?? host;
          const author = sanitizeText(typeof data.author_name === 'string' ? data.author_name : undefined);
          const thumbnail = sanitizeThumbnailUrl(
            typeof data.thumbnail_url === 'string' ? data.thumbnail_url : undefined,
            parsed.toString(),
          );
          const isYouTube = host.includes('youtube') || host.includes('youtu.be');
          const durationSec = typeof data.duration === 'number' ? data.duration : undefined;
          const duration = durationSec
            ? `${Math.floor(durationSec / 60)}:${String(Math.floor(durationSec % 60)).padStart(2, '0')}`
            : undefined;

          res.json({
            ok: true,
            source: 'oembed',
            title,
            author,
            provider,
            host,
            thumbnail,
            duration,
            availableQualities: isYouTube
              ? [
                  { value: '2160p', label: '4K Master (2160p)' },
                  { value: '1080p', label: '1080p Full HD' },
                  { value: '720p', label: '720p Lightweight' },
                ]
              : defaultQualities,
            availableFormats: [
              { value: 'mp4', label: 'MP4 (H.264)' },
              { value: 'mov', label: 'MOV (ProRes Proxy)' },
              { value: 'audio', label: 'Audio only (M4A)' },
            ],
          });
          return;
        }
      } catch {
        // Fall through to OpenGraph HTML inspection
      }
    }

    // 2. Try OpenGraph / HTML metadata inspection
    try {
      const fetched = await safeFetchText(parsed.toString());
      if (fetched.contentType.includes('video/') || fetched.contentType.includes('audio/')) {
        const lastSeg = parsed.pathname.split('/').filter(Boolean).pop() || 'direct-media';
        const isAudio = fetched.contentType.includes('audio/');
        res.json({
          ok: true,
          source: 'direct',
          title: sanitizeText(lastSeg) ?? lastSeg,
          provider: host,
          host,
          availableQualities: isAudio ? [] : [{ value: '1080p', label: 'Original Source' }],
          availableFormats: [
            { value: isAudio ? 'audio' : 'mp4', label: isAudio ? 'Audio Stream' : 'Direct Video' },
          ],
        });
        return;
      }

      const ogTitle =
        extractMeta(fetched.text, 'og:title') ??
        extractMeta(fetched.text, 'twitter:title') ??
        fetched.text.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
      const ogImage =
        extractMeta(fetched.text, 'og:image') ??
        extractMeta(fetched.text, 'twitter:image');
      const ogSite = extractMeta(fetched.text, 'og:site_name');
      const ogDesc =
        extractMeta(fetched.text, 'og:description') ??
        extractMeta(fetched.text, 'description');

      res.json({
        ok: true,
        source: 'opengraph',
        title: sanitizeText(ogTitle) ?? host,
        provider: sanitizeText(ogSite) ?? host,
        description: sanitizeText(ogDesc, 200),
        host,
        thumbnail: sanitizeThumbnailUrl(ogImage, fetched.finalUrl),
        availableQualities: defaultQualities,
        availableFormats: defaultFormats,
      });
    } catch (err) {
      res.json({
        ok: false,
        fallback: true,
        host,
        error: err instanceof Error ? err.message : 'Remote host did not return metadata.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, port: 3000, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Muse Space server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
