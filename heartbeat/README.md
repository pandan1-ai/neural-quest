# نبضة للإمارات — Heartbeat for the Emirates 🇦🇪

Goal: **300,000 heartbeats**. Every beat raises the UAE flag. Every 30,000 beats raise it 10% of the pole's height (gold rings on the pole mark each 10% stage).

| Beats | Flag height |
|---|---|
| 30,000 | 10% |
| 60,000 | 20% |
| … | … |
| 300,000 | 100% |

The flag rises a little with every single beat. The table values are the stage marks it passes on the way up.

## How it works
- Visitors open the link and press ❤️ «نبضة للإمارات». They hear a heartbeat and the flag rises.
- **One central counter.** `server.js` holds the only count and pushes every change to all open pages (Server-Sent Events). Every platform that links to or embeds this page shows the same number. It is not a sum of likes or views.
- **One beat per participant, as far as possible:**
  - a random device id kept in the browser's `localStorage`;
  - an `HttpOnly` cookie set by the server;
  - a cap on beats from one IP address (`IP_CAP`, default 40, because schools and offices share one address);
  - a per-IP rate limit (1 request per second, bursts of 5).
  A determined person can still clear their browser data and beat again. For stronger protection, add a CAPTCHA (e.g. Cloudflare Turnstile) or a sign-in (UAE PASS) to `/api/beat`.
- **At 300,000:** the server stops accepting beats, the ambient heartbeat stops, the flag reaches the top, the camera turns 360° around the pole, the national anthem plays, and the closing words appear:
  > 300 ألف نبضة.. وقلب واحد ينبض بحب الإمارات.
  > «ما دام فينا قلب ينبض.. ستبقى رايتنا عالية».

  Pages that open after the goal show the final view with a «إعادة اللحظة» replay button.

## Run
```bash
SECRET=<long random string> node heartbeat/server.js
# open http://localhost:8080/heartbeat/
```
No dependencies (Node 18+). Beats are saved in `heartbeat/data/beats.log`, one line per beat. The count survives restarts. Only salted hashes are stored, never raw IP addresses or ids.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | 8080 | |
| `GOAL` | 300000 | The page reads the goal from the server |
| `SECRET` | — | Salt for hashes. **Required in production** |
| `IP_CAP` | 40 | Max beats from one IP |
| `TRUST_PROXY` | off | `1` when behind a reverse proxy / load balancer |
| `ALLOWED_ORIGINS` | — | Origins allowed to call the API from another domain |
| `DATA_DIR` | `heartbeat/data` | Where the log is kept (use a persistent disk) |

**Page hosted on GitHub Pages, server elsewhere:** set `apiBase` in `config.js` to the server URL, and set `ALLOWED_ORIGINS=https://pandan1-ai.github.io` on the server.

**Scale:** a single Node process handles many thousands of concurrent viewers. Run **one** instance only: the count lives in that process. To run several instances, move the count and the "seen" sets to Redis (`INCR` + `SADD`).

## Test the final moment
- Demo without a server: open `heartbeat/?demo=299950`. A labelled demo mode simulates other participants and reaches the goal in a few seconds. `?sim=0` turns the simulation off.
- With the real server: `GOAL=5 DATA_DIR=/tmp/hb node heartbeat/server.js`, then press the button from 5 different browsers.

## Big screens
`heartbeat/?screen=1` hides the button and enlarges the counter, for displays at events.

## National anthem
No anthem recording is included. Add a recording the organisers are licensed to use (for example `heartbeat/media/anthem.mp3`) and set `anthemUrl` in `config.js`. Browsers only play sound after the viewer has interacted with the page. Anyone who pressed the button or the 🔊 button hears it live; others get the replay button.

## Files
- `index.html`, `heartbeat.css`, `heartbeat.js`: the page (Arabic, RTL)
- `config.js`: API address and anthem file
- `server.js`: the central counter
- `vendor/three.min.js`: three.js r128 (MIT, see `vendor/three-LICENSE.txt`), bundled so the page does not depend on a CDN
