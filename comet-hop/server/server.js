// Comet Hop : serveur du classement en ligne (record + défi du jour).
// Lancer : npm install && npm start   (port : variable PORT, 8080 par défaut)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const FILE = process.env.DATA_FILE || path.join(__dirname, 'scores.json');
const TOP = 50;

/* ---------- Classements ---------- */
let db = { solo: [], daily: {} };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) {}
let dirty = false;
setInterval(() => { if (dirty) { dirty = false; fs.writeFile(FILE, JSON.stringify(db), () => {}); } }, 5000);

const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Comet';
const dayNow = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
// La date du joueur (fuseau local) est acceptée si elle est à un jour près de celle du serveur.
const okDay = d => Number.isInteger(d) && Math.abs(Date.UTC(d / 10000 | 0, (d / 100 | 0) % 100 - 1, d % 100) - Date.now()) < 36 * 3600e3;
function board(mode, d) {
  if (mode === 'daily') {
    const k = okDay(d) ? d : dayNow();
    for (const old of Object.keys(db.daily)) if (Math.abs(+old - k) > 3 && +old < k) delete db.daily[old];
    return db.daily[k] || (db.daily[k] = []);
  }
  return db.solo;
}
function submit(mode, d, name, s) {
  const b = board(mode, d);
  const e = b.find(r => r.n === name);
  if (e) { if (s > e.s) e.s = s; } else b.push({ n: name, s });
  b.sort((a, c) => c.s - a.s);
  const rank = b.findIndex(r => r.n === name) + 1;
  if (b.length > 1000) b.length = 1000;
  dirty = true;
  return rank;
}

const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };

/* ---------- Serveur ---------- */
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
  res.end('Comet Hop server OK');
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });
let nextId = 1;
const clients = new Set();

wss.on('connection', ws => {
  const c = { id: 'p' + nextId++, ws, name: 'Comet', msgs: 0 };
  clients.add(c);
  ws.on('message', raw => {
    if (++c.msgs > 60) return;            // anti-spam : 60 messages/seconde max
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    switch (m.t) {
      case 'hello': c.name = cleanName(m.name); break;
      case 'score': {
        const s = Math.floor(+m.s);
        if (!(s > 0 && s < 100000) || !['solo', 'daily'].includes(m.mode)) return;
        c.name = cleanName(m.name || c.name);
        send(ws, { t: 'rank', mode: m.mode, rank: submit(m.mode, m.d, c.name, s) });
        break;
      }
      case 'top': {
        const mode = ['solo', 'daily'].includes(m.mode) ? m.mode : 'solo';
        send(ws, { t: 'top', mode, list: board(mode, m.d).slice(0, TOP) });
        break;
      }
    }
  });
  ws.on('close', () => clients.delete(c));
});
// remise à zéro du compteur anti-spam chaque seconde
setInterval(() => { for (const c of clients) c.msgs = 0; }, 1000);

server.listen(PORT, () => console.log('Comet Hop server on :' + PORT));
