// Genera la versión "a prueba de balas" del itinerario: sin CSS moderno
// (sin variables, sin clamp, sin flexbox, sin grid, sin sticky, sin backdrop-filter,
// sin <details>). Renderiza en navegadores viejos tipo iOS 9-12 / Android 5-7.
// Salida: compat.html
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SRC = '/root/.openclaw/workspace/demente/src/data/viajes.js';
fs.writeFileSync('/tmp/viaje-compat.cjs', fs.readFileSync(SRC, 'utf8').replace('export const CDMX_TRIP =', 'module.exports ='));
const TRIP = require('/tmp/viaje-compat.cjs');

const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const shortDate = (s) => { const d = parse(s); return DOW[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; };
const longDate = (s) => { const d = parse(s); return DOW[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MONTHS[d.getUTCMonth()] + '. ' + d.getUTCFullYear(); };
const TIPOS = { visita: 'Visita', comida: 'Comida', traslado: 'Traslado', descanso: 'Descanso' };
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const total = TRIP.dias.reduce((a, d) => a + d.actividades.length, 0);

const html = '<!DOCTYPE html>\n<html lang="es-MX">\n<head>\n' +
'<meta charset="utf-8" />\n' +
'<meta http-equiv="X-UA-Compatible" content="IE=edge" />\n' +
'<meta name="viewport" content="width=device-width, initial-scale=1" />\n' +
'<title>' + esc(TRIP.nombre) + ' · Itinerario</title>\n' +
'<meta name="description" content="Itinerario del viaje ' + esc(TRIP.nombre) + ' en Ciudad de México." />\n' +
`<style>
body{margin:0;padding:0;background:#FAF6EF;color:#16150F;
  font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5}
.page{width:92%;max-width:900px;margin:0 auto;padding:20px 0 40px}
.hero{text-align:center;padding:14px 0 10px}
.hero .emoji{font-size:40px;line-height:1.2}
h1{font-size:26px;margin:8px 0 6px;line-height:1.2}
.sub{color:#6F6A5E;font-size:15px;margin:0}
.dates{display:inline-block;margin:12px 0 0;padding:6px 14px;background:#FBEAE7;color:#C0392B;
  border-radius:20px;font-weight:bold;font-size:14px}
.chips{margin:14px 0 0}
.chip{display:inline-block;margin:3px;padding:6px 12px;background:#fff;border:1px solid #E8E1D4;
  border-radius:20px;font-size:13px;color:#6F6A5E}
.chip b{color:#16150F}
.box{background:#fff;border:1px solid #E8E1D4;border-radius:10px;padding:16px;margin:16px 0}
.box h3{margin:0 0 8px;font-size:15px}
.box p{margin:0 0 8px;font-size:14px;color:#4a4640}
.box p:last-child{margin-bottom:0}
.day{background:#fff;border:1px solid #E8E1D4;border-radius:10px;padding:16px;margin:0 0 16px}
.day-head{border-bottom:1px solid #E8E1D4;padding-bottom:10px;margin-bottom:12px}
.num{display:inline-block;width:34px;height:34px;line-height:34px;text-align:center;background:#FBEAE7;
  color:#C0392B;border-radius:8px;font-weight:bold;font-size:15px;vertical-align:middle;margin-right:8px}
.day-title{display:inline-block;vertical-align:middle;width:82%}
.day-title h2{font-size:18px;margin:0;line-height:1.25}
.date{color:#6F6A5E;font-size:13px;margin:2px 0 0}
.resumen{font-size:15px;margin:0 0 10px}
.nota{background:#FBEAE7;border-left:3px solid #C0392B;padding:10px 12px;margin:0 0 14px;
  font-size:13px;color:#6b2a22}
.act{border-top:1px solid #F0EBE2;padding:12px 0 4px}
.act:first-child{border-top:0}
.hora{font-weight:bold;font-size:13px;color:#6F6A5E;margin-right:6px}
.titulo{font-weight:bold;font-size:15px}
.lugar{color:#6F6A5E;font-size:13px;margin:2px 0 0}
.tags{margin:6px 0 0}
.tag{display:inline-block;margin:2px 4px 2px 0;padding:3px 9px;background:#F5F1E8;border:1px solid #E8E1D4;
  border-radius:12px;font-size:12px;color:#6F6A5E}
.tag.s-visita{color:#C0392B;border-color:#EFD3CE;font-weight:bold}
.tag.s-comida{color:#B26B00;border-color:#EFE0C4;font-weight:bold}
.tag.s-traslado{color:#2C6E8F;border-color:#CFE0E8;font-weight:bold}
.tag.s-descanso{color:#6B4E9B;border-color:#DFD6EE;font-weight:bold}
.note{font-size:13px;color:#4a4640;margin:6px 0 0}
.empty{text-align:center;color:#6F6A5E;font-style:italic;font-size:14px;padding:14px;border:1px dashed #E8E1D4;border-radius:8px}
.footer{text-align:center;color:#6F6A5E;font-size:12px;padding:24px 0 10px}
.footer p{margin:4px 0}
@media (max-width:560px){
  h1{font-size:22px}
  .page{width:94%}
  .day-title{width:76%}
  .day-title h2{font-size:16px}
}
@media print{
  body{background:#fff}
  .day{page-break-inside:avoid;border-color:#ddd}
}
</style>
</head>
<body>
<div class="page">
  <div class="hero">
    <div class="emoji">${esc(TRIP.emoji)}</div>
    <h1>${esc(TRIP.nombre)}</h1>
    <p class="sub">${esc(TRIP.destino)} · itinerario día por día</p>
    <div class="dates">${esc(shortDate(TRIP.inicio))} → ${esc(shortDate(TRIP.fin))}</div>
    <div class="chips">
      <span class="chip">📅 <b>${TRIP.dias.length} días</b></span>
      <span class="chip">👥 <b>${TRIP.viajeros} viajeros</b></span>
      <span class="chip">🎯 <b>${total} actividades</b></span>
      <span class="chip">🚇 <b>${esc(TRIP.transporte)}</b></span>
    </div>
  </div>

  <div class="box">
    <h3>Notas del plan</h3>
    <p>${esc(TRIP.notas)}</p>
    <p><b>Base:</b> ${esc(TRIP.base)}</p>
  </div>
`;

let body = '';
for (let i = 0; i < TRIP.dias.length; i++) {
  const d = TRIP.dias[i];
  body += '  <div class="day" id="dia-' + (i + 1) + '">\n';
  body += '    <div class="day-head"><span class="num">' + (i + 1) + '</span>' +
    '<span class="day-title"><h2>' + esc(d.titulo) + '</h2>' +
    '<p class="date">' + esc(longDate(d.fecha)) + '</p></span></div>\n';
  body += '    <p class="resumen">' + esc(d.resumen) + '</p>\n';
  if (d.nota) body += '    <div class="nota">' + esc(d.nota) + '</div>\n';
  if (!d.actividades.length) {
    body += '    <div class="empty">Sin actividades agendadas.</div>\n';
  } else {
    for (const a of d.actividades) {
      const tipo = TIPOS[a.tipo] || a.tipo || '';
      body += '    <div class="act">\n';
      body += '      <div><span class="hora">' + esc(a.hora) + '</span><span class="titulo">' + esc(a.titulo) + '</span></div>\n';
      if (a.lugar) body += '      <p class="lugar">' + esc(a.lugar) + '</p>\n';
      body += '      <div class="tags"><span class="tag s-' + (a.tipo || 'otros') + '">' + esc(tipo) + '</span>';
      if (a.duracion) body += '<span class="tag">⏱ ' + esc(a.duracion) + '</span>';
      if (a.transporte) body += '<span class="tag">🚇 ' + esc(a.transporte) + '</span>';
      if (a.costo) body += '<span class="tag">💵 ' + esc(a.costo) + '</span>';
      body += '</div>\n';
      if (a.notas) body += '      <p class="note">' + esc(a.notas) + '</p>\n';
      body += '    </div>\n';
    }
  }
  body += '  </div>\n\n';
}

const out = html + body +
'\n  <div class="footer">\n' +
'    <p>' + esc(TRIP.emoji) + ' ' + esc(TRIP.nombre) + ' · ' + esc(shortDate(TRIP.inicio)) + ' – ' + esc(shortDate(TRIP.fin)) + '</p>\n' +
'    <p>Itinerario armado para transporte público. Verifica horarios y precios antes de salir.</p>\n' +
'  </div>\n</div>\n</body>\n</html>\n';

fs.writeFileSync('/root/.openclaw/workspace/viaje-cdmx/compat.html', out);
console.log('OK → compat.html (' + (out.length / 1024).toFixed(1) + ' KB, ' + total + ' actividades)');
