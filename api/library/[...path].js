// Vercel Function — proxy for /library/* (the Ordo Librorum club, served
// by the sibling Librarity project).
//
// vercel.json rewrites /library/:path* -> /api/library/:path* (this
// function's route). The function is used because the
// plain external rewrite of the same shape has been shadowed by the
// static-file layer for Librarity's hashed .js/.css bundles, which broke
// the SPA on the school domain. A Function route is a first-class route
// and is never shadowed by static files, so this guarantees every
// /library/* request — assets included — reaches the upstream project.
//
// Librarity itself is never modified.

const UPSTREAM_BASE = 'https://librarity.vercel.app';
// Prefix of this function's route; stripped to recover the /library/... path.
const FN_PREFIX = '/api';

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
  // req.url is the post-rewrite URL, e.g. "/api/library/tools/?x=1"
  // (or the function's own route "/api/library/..."). Recover the
  // upstream path by stripping the function prefix.
  const rawUrl = req.url || '/';
  let pathAndQuery;
  if (rawUrl.startsWith(FN_PREFIX)) {
    pathAndQuery = rawUrl.slice(FN_PREFIX.length) || '/';
  } else if (rawUrl.startsWith('/library')) {
    pathAndQuery = rawUrl;
  } else {
    // Bare catch-all remainder (e.g. "/tools/") — assume it is the
    // portion after /library.
    pathAndQuery = '/library' + (rawUrl.startsWith('/') ? '' : '/') + rawUrl;
  }
  const target = new URL(
    (pathAndQuery.startsWith('/') ? '' : '/') + pathAndQuery,
    UPSTREAM_BASE
  );

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) {
    if (!DROP_REQ.has(key.toLowerCase())) headers.set(key, value);
  }
  // Note: Host is derived from the fetch URL; upstream Host is dropped from
  // the response via DROP_RES, so nothing needs setting here.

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
