// Genera un sitio estático (index.html) con el itinerario del viaje.
// Uso: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SRC = '/root/.openclaw/workspace/demente/src/data/viajes.js';

// Cargar el export del módulo de demente sin romperlo
const code = fs.readFileSync(SRC, 'utf8').replace('export const CDMX_TRIP =', 'module.exports =');
const tmp = '/tmp/viaje-build.cjs';
fs.writeFileSync(tmp, code);
const TRIP = require(tmp);

const totalActs = TRIP.dias.reduce((a, d) => a + d.actividades.length, 0);
const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const shortDate = (s) => {
  const dt = parse(s);
  return `${DOW[dt.getUTCDay()]} ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`;
};
const longDate = (s) => {
  const dt = parse(s);
  return `${DOW[dt.getUTCDay()]} ${dt.getUTCDate()} de ${MONTHS[dt.getUTCMonth()]}. ${dt.getUTCFullYear()}`;
};

const TIPO = {
  visita:   { label: 'Visita',   icon: '📍', cls: 'visita' },
  comida:   { label: 'Comida',   icon: '🌮', cls: 'comida' },
  traslado: { label: 'Traslado', icon: '🚇', cls: 'traslado' },
  descanso: { label: 'Descanso', icon: '🛌', cls: 'descanso' },
};

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const data = {
  nombre: TRIP.nombre,
  destino: TRIP.destino,
  emoji: TRIP.emoji,
  inicio: TRIP.inicio,
  fin: TRIP.fin,
  base: TRIP.base,
  transporte: TRIP.transporte,
  viajeros: TRIP.viajeros,
  notas: TRIP.notas,
  totalActs,
  dias: TRIP.dias.map((d, i) => ({
    n: i + 1,
    fecha: d.fecha,
    fechaCorta: shortDate(d.fecha),
    fechaLarga: longDate(d.fecha),
    titulo: d.titulo,
    resumen: d.resumen,
    nota: d.nota || '',
    actividades: d.actividades.map((a) => ({
      hora: a.hora,
      titulo: a.titulo,
      lugar: a.lugar || '',
      tipo: TIPO[a.tipo] || { label: a.tipo || '', icon: '•', cls: 'otros' },
      transporte: a.transporte || '',
      duracion: a.duracion || '',
      costo: a.costo || '',
      notas: a.notas || '',
    })),
  })),
};

const html = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(TRIP.nombre)} · Itinerario</title>
<meta name="description" content="Itinerario del viaje ${esc(TRIP.nombre)} — ${esc(shortDate(TRIP.inicio))} al ${esc(shortDate(TRIP.fin))}, Ciudad de México." />
<meta name="theme-color" content="#FAF6EF" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(TRIP.nombre)} · Itinerario" />
<meta property="og:description" content="${esc(TRIP.dias.length)} días en CDMX con transporte público, comidas y visitas." />
<style>
:root{
  --bg:#FAF6EF; --surface:#fff; --ink:#16150F; --muted:#6F6A5E;
  --line:#E8E1D4; --accent:#C0392B; --accent-soft:#FBEAE7;
  --visita:#C0392B; --comida:#B26B00; --traslado:#2C6E8F; --descanso:#6B4E9B;
  --r:16px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  margin:0; background:var(--bg); color:var(--ink);
  font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  line-height:1.55; -webkit-font-smoothing:antialiased;
}
.wrap{max-width:920px;margin:0 auto;padding:0 18px}
a{color:var(--accent)}

/* ---------- Hero ---------- */
header.hero{padding:44px 0 26px;text-align:center}
.hero .emoji{font-size:46px;line-height:1}
.hero h1{
  margin:10px 0 6px;font-size:clamp(1.7rem,5.2vw,2.7rem);
  letter-spacing:-.02em;line-height:1.1;
}
.hero .sub{margin:0;color:var(--muted);font-size:1rem}
.hero .dates{
  display:inline-block;margin-top:14px;padding:7px 16px;border-radius:999px;
  background:var(--accent-soft);color:var(--accent);font-weight:600;font-size:.9rem;
}
.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px}
.chip{
  display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;
  background:var(--surface);border:1px solid var(--line);font-size:.82rem;color:var(--muted);
}
.chip b{color:var(--ink);font-weight:600}

/* ---------- Notas ---------- */
details.notas{
  margin:8px 0 26px;background:var(--surface);border:1px solid var(--line);
  border-radius:var(--r);padding:0 18px;
}
details.notas summary{
  cursor:pointer;padding:15px 0;font-weight:600;font-size:.92rem;list-style:none;
  display:flex;align-items:center;gap:8px;
}
details.notas summary::-webkit-details-marker{display:none}
details.notas summary::after{content:"＋";margin-left:auto;color:var(--muted)}
details.notas[open] summary::after{content:"－"}
details.notas p{margin:0 0 16px;color:var(--muted);font-size:.9rem}

/* ---------- Nav días ---------- */
nav.days{
  position:sticky;top:0;z-index:20;background:rgba(250,246,239,.92);
  backdrop-filter:blur(10px);border-bottom:1px solid var(--line);
  margin:0 -18px 26px;padding:10px 18px;
}
nav.days .rail{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
nav.days .rail::-webkit-scrollbar{display:none}
nav.days a{
  flex:0 0 auto;text-decoration:none;color:var(--muted);font-size:.78rem;
  padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);
  white-space:nowrap;font-weight:600;
}
nav.days a:hover{border-color:var(--accent);color:var(--accent)}

/* ---------- Día ---------- */
section.day{
  background:var(--surface);border:1px solid var(--line);border-radius:var(--r);
  padding:22px;margin-bottom:20px;scroll-margin-top:74px;
  box-shadow:0 18px 40px -34px rgba(20,20,19,.5);
}
.day-head{display:flex;gap:14px;align-items:flex-start}
.day-num{
  flex:0 0 auto;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;
  background:var(--accent-soft);color:var(--accent);font-weight:700;font-size:1.05rem;
}
.day-head h2{margin:0;font-size:1.18rem;line-height:1.25;letter-spacing:-.01em}
.day-head .date{margin:2px 0 0;color:var(--muted);font-size:.82rem}
.day-resumen{margin:14px 0 0;color:var(--ink);font-size:.94rem}
.day-nota{
  margin:12px 0 0;padding:12px 14px;border-left:3px solid var(--accent);
  background:var(--accent-soft);border-radius:0 10px 10px 0;color:#6b2a22;font-size:.86rem;
}
.day-empty{margin:16px 0 0;color:var(--muted);font-size:.9rem;font-style:italic;text-align:center;padding:18px;border:1px dashed var(--line);border-radius:12px}

/* ---------- Timeline ---------- */
ol.timeline{list-style:none;margin:20px 0 0;padding:0;position:relative}
ol.timeline::before{
  content:"";position:absolute;left:8px;top:8px;bottom:8px;width:2px;background:var(--line);
}
li.act{position:relative;padding:0 0 18px 30px}
li.act:last-child{padding-bottom:0}
li.act::before{
  content:"";position:absolute;left:3px;top:6px;width:12px;height:12px;border-radius:50%;
  background:var(--surface);border:3px solid var(--dot,var(--line)) ;
}
li.act.t-visita{--dot:var(--visita)} li.act.t-comida{--dot:var(--comida)}
li.act.t-traslado{--dot:var(--traslado)} li.act.t-descanso{--dot:var(--descanso)}
.act-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px}
.act-hora{font-variant-numeric:tabular-nums;font-weight:700;font-size:.8rem;color:var(--muted);letter-spacing:.02em}
.act-title{font-weight:600;font-size:.98rem;margin:0;flex:1 1 auto;min-width:180px}
.act-lugar{color:var(--muted);font-size:.85rem;margin:2px 0 0}
.meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tag{
  display:inline-flex;align-items:center;gap:4px;font-size:.72rem;padding:3px 9px;
  border-radius:999px;background:#F5F1E8;color:var(--muted);border:1px solid var(--line);
}
.tag.tipo{font-weight:600;background:transparent}
.tag.tipo.visita{color:var(--visita);border-color:#EFD3CE}
.tag.tipo.comida{color:var(--comida);border-color:#EFE0C4}
.tag.tipo.traslado{color:var(--traslado);border-color:#CFE0E8}
.tag.tipo.descanso{color:var(--descanso);border-color:#DFD6EE}
.act-nota{margin:9px 0 0;font-size:.85rem;color:#4a4640}

/* ---------- Footer ---------- */
footer{padding:34px 0 54px;text-align:center;color:var(--muted);font-size:.78rem}
footer p{margin:4px 0}

@media (max-width:560px){
  header.hero{padding:32px 0 20px}
  section.day{padding:18px 16px;border-radius:14px}
  .day-num{width:40px;height:40px;font-size:.95rem}
  nav.days{margin-left:-14px;margin-right:-14px;padding-left:14px;padding-right:14px}
}

@media print{
  nav.days,details.notas{display:none}
  body{background:#fff}
  section.day{box-shadow:none;break-inside:avoid;border-color:#ddd}
  li.act{break-inside:avoid}
  a{color:inherit;text-decoration:none}
}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div class="emoji">${esc(TRIP.emoji)}</div>
    <h1>${esc(TRIP.nombre)}</h1>
    <p class="sub">${esc(TRIP.destino)} · itinerario día por día</p>
    <div class="dates">${esc(shortDate(TRIP.inicio))} → ${esc(shortDate(TRIP.fin))}</div>
    <div class="chips">
      <span class="chip">📅 <b>${TRIP.dias.length} días</b></span>
      <span class="chip">👥 <b>${TRIP.viajeros} viajeros</b></span>
      <span class="chip">🎯 <b>${totalActs} actividades</b></span>
      <span class="chip">🚇 <b>${esc(TRIP.transporte)}</b></span>
    </div>
  </header>

  <details class="notas">
    <summary>Notas del plan</summary>
    <p>${esc(TRIP.notas)}</p>
    <p>🏨 Base: ${esc(TRIP.base)}</p>
  </details>

  <nav class="days" aria-label="Días del viaje">
    <div class="rail">
      ${data.dias.map((d) => `<a href="#dia-${d.n}">Día ${d.n} · ${esc(d.fechaCorta)}</a>`).join('\n      ')}
    </div>
  </nav>

  ${data.dias
    .map(
      (d) => `  <section class="day" id="dia-${d.n}">
    <div class="day-head">
      <div class="day-num">${d.n}</div>
      <div>
        <h2>${esc(d.titulo)}</h2>
        <p class="date">${esc(d.fechaLarga)}</p>
      </div>
    </div>
    <p class="day-resumen">${esc(d.resumen)}</p>
    ${d.nota ? `<p class="day-nota">💡 ${esc(d.nota)}</p>` : ''}
    ${
      d.actividades.length
        ? `<ol class="timeline">
      ${d.actividades
        .map(
          (a) => `<li class="act t-${a.tipo.cls}">
        <div class="act-top">
          <span class="act-hora">${esc(a.hora)}</span>
          <p class="act-title">${esc(a.titulo)}</p>
        </div>
        ${a.lugar ? `<p class="act-lugar">${esc(a.lugar)}</p>` : ''}
        <div class="meta">
          <span class="tag tipo ${a.tipo.cls}">${a.tipo.icon} ${esc(a.tipo.label)}</span>
          ${a.duracion ? `<span class="tag">⏱ ${esc(a.duracion)}</span>` : ''}
          ${a.transporte ? `<span class="tag">🚇 ${esc(a.transporte)}</span>` : ''}
          ${a.costo ? `<span class="tag">💵 ${esc(a.costo)}</span>` : ''}
        </div>
        ${a.notas ? `<p class="act-nota">${esc(a.notas)}</p>` : ''}
      </li>`
        )
        .join('\n      ')}
    </ol>`
        : `<p class="day-empty">Sin actividades agendadas.</p>`
    }
  </section>`
    )
    .join('\n\n')}

  <footer>
    <p>${esc(TRIP.emoji)} ${esc(TRIP.nombre)} · ${esc(shortDate(TRIP.inicio))} – ${esc(shortDate(TRIP.fin))}</p>
    <p>Itinerario armado para transporte público. Verifica horarios y precios antes de salir.</p>
  </footer>
</div>
</body>
</html>
`;

const out = path.join(path.dirname(new URL(import.meta.url).pathname), 'index.html');
fs.writeFileSync(out, html);
console.log('OK →', out, `(${(html.length / 1024).toFixed(1)} KB, ${totalActs} actividades)`);
