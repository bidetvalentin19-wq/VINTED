// Comet Hop : serveur en ligne (classements + salons coop).
// Lancer : npm install && npm start   (port : variable PORT, 8080 par défaut)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const FILE = process.env.DATA_FILE || path.join(__dirname, 'scores.json');
const TOP = 50;

/* ---------- Classements ---------- */
let db = { solo: [], coop: [], daily: {} };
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
  return mode === 'coop' ? db.coop : db.solo;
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

/* ---------- Salons coop ---------- */
const rooms = new Map();
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
function newCode() { let c; do { c = Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''); } while (rooms.has(c)); return c; }
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const bcast = (room, m, except) => { for (const p of room.players) if (p !== except) send(p.ws, m); };
function roomInfo(room) { bcast(room, { t: 'room', code: room.code, host: room.host.id, players: room.players.map(p => ({ id: p.id, n: p.name })) }); }
function checkOver(room) {
  if (!room.playing || room.players.some(p => p.st !== 'out')) return;
  room.playing = false;
  const team = room.all.map(p => ({ n: p.name, s: p.score }));
  const total = team.reduce((a, p) => a + p.s, 0);
  const name = team.map(p => p.n).join(' + ').slice(0, 40);
  if (total > 0) submit('coop', 0, name, total);
  bcast(room, { t: 'over', total, team });
}
function leave(c) {
  const room = c.room; if (!room) return;
  c.room = null;
  room.players = room.players.filter(p => p !== c);
  if (!room.players.length) { rooms.delete(room.code); return; }
  if (room.host === c) room.host = room.players[0];
  if (room.playing) { bcast(room, { t: 'mate', id: c.id, st: 'left' }); c.st = 'out'; checkOver(room); }
  else roomInfo(room);
}

/* ---------- Serveur ---------- */
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
  res.end(`Comet Hop server OK. ${rooms.size} salon(s).`);
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });
let nextId = 1;
const clients = new Set();

wss.on('connection', ws => {
  const c = { id: 'p' + nextId++, ws, name: 'Comet', room: null, st: 'alive', score: 0, msgs: 0 };
  clients.add(c);
  send(ws, { t: 'welcome', id: c.id });
  ws.on('message', raw => {
    if (++c.msgs > 60) return;            // anti-spam : 60 messages/seconde max
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    const room = c.room;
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
        const mode = ['solo', 'daily', 'coop'].includes(m.mode) ? m.mode : 'solo';
        send(ws, { t: 'top', mode, list: board(mode, m.d).slice(0, TOP) });
        break;
      }
      case 'create': {
        leave(c); c.name = cleanName(m.name || c.name);
        const r = { code: newCode(), host: c, players: [c], all: [], playing: false };
        rooms.set(r.code, r); c.room = r; roomInfo(r);
        break;
      }
      case 'join': {
        const r = rooms.get(String(m.code || '').toUpperCase());
        if (!r || r.playing || r.players.length >= 4) { send(ws, { t: 'err', e: 'room' }); return; }
        leave(c); c.name = cleanName(m.name || c.name);
        r.players.push(c); c.room = r; roomInfo(r);
        break;
      }
      case 'leave': leave(c); break;
      case 'start':
        if (!room || room.host !== c || room.playing || room.players.length < 2) return;
        room.playing = true; room.all = room.players.slice();
        for (const p of room.players) { p.st = 'alive'; p.score = 0; }
        bcast(room, { t: 'start', seed: Math.floor(Math.random() * 1e9) + 1 });
        break;
      case 'st':
        if (!room || !room.playing) return;
        if (c.st === 'alive') c.score = Math.max(0, Math.min(100000, Math.floor(+m.s) || 0));
        bcast(room, { t: 'st', id: c.id, x: +m.x || 0, y: +m.y || 0, s: c.score, k: Math.floor(+m.k) || 0 }, c);
        break;
      case 'perfect':
        if (room && room.playing && c.st === 'alive') bcast(room, { t: 'perfect', id: c.id }, c);
        break;
      case 'down': case 'up':
        if (!room || !room.playing || c.st === 'out') return;
        c.st = m.t === 'down' ? 'down' : 'alive';
        bcast(room, { t: 'mate', id: c.id, st: m.t }, c);
        break;
      case 'out':
        if (!room || !room.playing || c.st === 'out') return;
        c.st = 'out'; c.score = Math.max(c.score, Math.min(100000, Math.floor(+m.s) || 0));
        bcast(room, { t: 'mate', id: c.id, st: 'out' }, c);
        checkOver(room);
        break;
    }
  });
  ws.on('close', () => { clients.delete(c); leave(c); });
});
// remise à zéro du compteur anti-spam chaque seconde
setInterval(() => { for (const c of clients) c.msgs = 0; }, 1000);

server.listen(PORT, () => console.log('Comet Hop server on :' + PORT));
