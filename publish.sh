#!/usr/bin/env bash
# Publica el itinerario en los dos destinos:
#   1) GitHub Pages → https://kekocham.github.io/viaje-cdmx/
#   2) Espejo en el server → http://74.208.34.66/viaje-cdmx/
# Uso: ./publish.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "▸ Generando HTML…"
node build.mjs
node build-compat.mjs

echo "▸ Copiando al espejo del server…"
install -m 644 compat.html /var/www/viaje-cdmx/index.html
install -m 644 index.html  /var/www/viaje-cdmx/moderno.html

echo "▸ Verificando el espejo…"
code=$(curl -s -o /dev/null -w "%{http_code}" -m 10 http://127.0.0.1/viaje-cdmx/)
[ "$code" = "200" ] || { echo "✗ El espejo respondió $code"; exit 1; }
acts=$(curl -s -m 10 http://127.0.0.1/viaje-cdmx/ | grep -c 'class="act"')
echo "  espejo OK ($acts actividades)"

echo "▸ Publicando en GitHub…"
git add -A
git commit -q -m "Actualiza itinerario $(date +%Y-%m-%d\ %H:%M)" || echo "  (sin cambios que subir)"
git push -q

echo "✓ Listo"
echo "  https://kekocham.github.io/viaje-cdmx/        (moderna)"
echo "  https://kekocham.github.io/viaje-cdmx/compat.html"
echo "  http://74.208.34.66/viaje-cdmx/               (espejo, compatible)"
