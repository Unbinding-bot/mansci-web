// Vercel Function — proxy for /library/* (the Ordo Librorum club, served
// by the sibling Librarity project).
//
// vercel.json rewrites:
//   /library/:path*  ->  /api/library-proxy?path=:path*
// This function reads the sub-path from the `path` query param and fetches
// https://librarity.vercel.app/library/<path>, streaming the response back.
//
// Why a function at all: the plain external rewrite to librarity.vercel.app
// was shadowed by the static-file layer for Librarity's hashed .js/.css
// bundles (X-Vercel-Error: NOT_FOUND on the school domain), which broke the
// SPA. A Function route is never shadowed. Why query-param instead of a
// [...path] catch-all filename: the compiled catch-all only ever matched a
// single path segment (multi-segment asset paths 404'd), while passing the
// path through the query string has no segment-count behavior to discover.
//
// Any extra query params (cache busters, Librarity's own share/filter
// params) are forwarded upstream untouched after `path` is removed.
//
// Librarity itself is never modified.

const UPSTREAM_BASE = 'https://librarity.vercel.app';

// Hop-by-hop / undici-confusing headers to drop on the way up.
const DROP_REQ = new Set([
  'host',
  'connection',
  'keep-alive',
  'upgrade',
  'transfer-encoding',
  'content-length',
  'content-encoding',
  'accept-encoding', // ask for identity so we can forward the body verbatim
]);

// Headers not to pass back to the client.
const DROP_RES = new Set([
  'content-encoding',
  'transfer-encoding',
  'connection',
  'set-cookie',
  'server',
  'x-vercel-id',
  'x-vercel-cache',
]);

export default async function handler(req, res) {
  // req.url is the post-rewrite URL, e.g.
  //   /api/library-proxy?path=assets/index-XYZ.js
  const url = new URL(req.url || '/', 'https://placeholder.local');
  const sub = url.searchParams.get('path') || '';
  url.searchParams.delete('path');
  const rest = url.searchParams.toString();

  const target = UPSTREAM_BASE + '/library/' + sub + (rest ? '?' + rest : '');

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) {
    if (!DROP_REQ.has(key.toLowerCase())) headers.set(key, value);
  }
  // Host is derived from the fetch URL automatically.

  const init = {
    method: req.method,
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(20_000),
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    let body;
    if (typeof req.arrayBuffer === 'function') {
      body = await req.arrayBuffer();
    } else if (req.body && typeof req.body[Symbol.asyncIterator] === 'function') {
      const chunks = [];
      for await (const c of req.body) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
      body = Buffer.concat(chunks);
    }
    if (body !== undefined) {
      init.body = body;
      headers.set('content-length', String(body.byteLength ?? body.length));
    }
  }

  try {
    const upstream = await fetch(target, init);
    const data = await upstream.arrayBuffer();

    for (const [key, value] of upstream.headers.entries()) {
      if (!DROP_RES.has(key.toLowerCase())) res.setHeader(key, value);
    }
    res.status(upstream.status);
    res.end(Buffer.from(data));
  } catch (err) {
    res.status(502);
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    res.end('library proxy upstream error: ' + (err && err.message ? err.message : 'unknown'));
  }
}
