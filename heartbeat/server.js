#!/usr/bin/env node
/*
 * Heartbeat for the Emirates: central counter server.
 *
 * One process holds the single source of truth for the beat count and
 * pushes every change to all connected browsers (Server-Sent Events), so
 * every platform that embeds the page sees the same number.
 *
 * No dependencies. Run:  node heartbeat/server.js
 *
 * Environment variables:
 *   PORT              default 8080
 *   GOAL              default 300000
 *   DATA_DIR          default heartbeat/data  (append-only beats log lives here)
 *   SECRET            salt for hashing IPs / ids. SET THIS IN PRODUCTION.
 *   IP_CAP            max beats accepted from one IP address (default 40;
 *                     schools and offices share one IP, so keep it > 1)
 *   TRUST_PROXY       "1" when behind a reverse proxy / load balancer, so the
 *                     client IP is read from X-Forwarded-For
 *   ALLOWED_ORIGINS   comma-separated origins allowed to call the API from
 *                     another domain (e.g. https://pandan1-ai.github.io)
 *   STATIC_ROOT       folder served as static files (default: repo root)
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8080;
const GOAL = Number(process.env.GOAL) || 300000;
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const SECRET = process.env.SECRET || 'change-me-in-production';
const IP_CAP = Number(process.env.IP_CAP) || 40;
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',').map(s => s.trim()).filter(Boolean);
const STATIC_ROOT = path.resolve(process.env.STATIC_ROOT || path.join(__dirname, '..'));
const LOG_FILE = path.join(DATA_DIR, 'beats.log');

if (SECRET === 'change-me-in-production') {
  console.warn('[heartbeat] WARNING: SECRET is not set. Set it before going live.');
}

/* ------------------------------------------------------------------ state */

const seenDevices = new Set();   // hashed device ids (localStorage id)
const seenCookies = new Set();   // hashed cookie ids
const ipCounts = new Map();      // hashed ip -> accepted beats
let count = 0;

fs.mkdirSync(DATA_DIR, { recursive: true });
if (fs.existsSync(LOG_FILE)) {
  // Each line: "<deviceHash> <cookieHash> <ipHash> <isoTime>"
  for (const line of fs.readFileSync(LOG_FILE, 'utf8').split('\n')) {
    if (!line) continue;
    const [d, c, ip] = line.split(' ');
    if (d && d !== '-') seenDevices.add(d);
    if (c && c !== '-') seenCookies.add(c);
    if (ip) ipCounts.set(ip, (ipCounts.get(ip) || 0) + 1);
    count++;
  }
}
console.log(`[heartbeat] loaded ${count} beats from ${LOG_FILE}`);

const hash = v => crypto.createHmac('sha256', SECRET).update(String(v)).digest('base64url').slice(0, 22);

/* --------------------------------------------------------- rate limiting */

// Token bucket per IP: protects the server from floods. Separate from IP_CAP.
const buckets = new Map();
function allowRequest(ipKey) {
  const now = Date.now();
  const b = buckets.get(ipKey) || { tokens: 5, at: now };
  b.tokens = Math.min(5, b.tokens + (now - b.at) / 1000); // 1 token/sec, burst 5
  b.at = now;
  if (b.tokens < 1) { buckets.set(ipKey, b); return false; }
  b.tokens -= 1;
  buckets.set(ipKey, b);
  return true;
}
setInterval(() => {
  const cutoff = Date.now() - 60_000;
  for (const [k, b] of buckets) if (b.at < cutoff) buckets.delete(k);
}, 60_000).unref();

/* ------------------------------------------------------------ live push */

const clients = new Set();
let pushTimer = null;
function state() { return { count, goal: GOAL, done: count >= GOAL }; }
function broadcast() {
  // Coalesce bursts: at most ~4 pushes per second regardless of traffic.
  if (pushTimer) return;
  pushTimer = setTimeout(() => {
    pushTimer = null;
    const msg = `data: ${JSON.stringify(state())}\n\n`;
    for (const res of clients) res.write(msg);
  }, 250);
}
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 25_000).unref();

/* --------------------------------------------------------------- helpers */

function clientIp(req) {
  if (TRUST_PROXY) {
    const xff = req.headers['x-forwarded-for'];
    if (xff) return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
}

function sendJson(res, status, obj, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(obj));
}

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function readBody(req, limit = 2048) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > limit) { reject(new Error('too large')); req.destroy(); }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

/* -------------------------------------------------------------- handlers */

async function handleBeat(req, res) {
  const ip = hash('ip:' + clientIp(req));
  if (!allowRequest(ip)) return sendJson(res, 429, { error: 'slow_down', ...state() });

  if (count >= GOAL) return sendJson(res, 200, { accepted: false, reason: 'done', ...state() });

  let body = {};
  try { body = JSON.parse(await readBody(req) || '{}'); } catch { return sendJson(res, 400, { error: 'bad_json' }); }

  const deviceId = typeof body.deviceId === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(body.deviceId) ? body.deviceId : null;
  if (!deviceId) return sendJson(res, 400, { error: 'missing_device' });

  let cookieId = readCookie(req, 'hb_id');
  const setCookie = [];
  if (!cookieId || !/^[A-Za-z0-9-]{16,64}$/.test(cookieId)) {
    cookieId = crypto.randomUUID();
    const crossSite = ALLOWED_ORIGINS.length > 0;
    setCookie.push(`hb_id=${cookieId}; Path=/; Max-Age=31536000; HttpOnly; ${crossSite ? 'SameSite=None; Secure' : 'SameSite=Lax'}`);
  }
  const headers = setCookie.length ? { 'Set-Cookie': setCookie } : {};

  const d = hash('dev:' + deviceId);
  const c = hash('ck:' + cookieId);
  if (seenDevices.has(d) || seenCookies.has(c)) {
    return sendJson(res, 200, { accepted: false, reason: 'already', ...state() }, headers);
  }
  if ((ipCounts.get(ip) || 0) >= IP_CAP) {
    return sendJson(res, 200, { accepted: false, reason: 'ip_cap', ...state() }, headers);
  }

  // Node runs this synchronously, so check-and-increment cannot race.
  seenDevices.add(d);
  seenCookies.add(c);
  ipCounts.set(ip, (ipCounts.get(ip) || 0) + 1);
  count++;
  fs.appendFileSync(LOG_FILE, `${d} ${c} ${ip} ${new Date().toISOString()}\n`);
  broadcast();
  return sendJson(res, 200, { accepted: true, ...state() }, headers);
}

function handleStream(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write(`retry: 3000\ndata: ${JSON.stringify(state())}\n\n`);
  clients.add(res);
  req.on('close', () => clients.delete(res));
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
};

function handleStatic(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (urlPath === '/') urlPath = '/heartbeat/';
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const file = path.resolve(STATIC_ROOT, '.' + urlPath);
  if (!file.startsWith(STATIC_ROOT + path.sep) || file.startsWith(DATA_DIR)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
}

/* ---------------------------------------------------------------- server */

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname.startsWith('/api/')) {
    cors(req, res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (pathname === '/api/state' && req.method === 'GET') return sendJson(res, 200, state());
    if (pathname === '/api/stream' && req.method === 'GET') return handleStream(req, res);
    if (pathname === '/api/beat' && req.method === 'POST') {
      return handleBeat(req, res).catch(() => sendJson(res, 500, { error: 'server' }));
    }
    return sendJson(res, 404, { error: 'not_found' });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  return handleStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`[heartbeat] goal ${GOAL}, listening on http://localhost:${PORT}/heartbeat/`);
});
