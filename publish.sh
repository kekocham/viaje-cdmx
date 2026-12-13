#!/usr/bin/env bash
# Publica el itinerario en GitHub Pages → https://kekocham.github.io/viaje-cdmx/
# Uso: ./publish.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "▸ Generando HTML…"
node build.mjs

echo "▸ Publicando en GitHub…"
git add -A
git commit -q -m "Actualiza itinerario $(date +%Y-%m-%d\ %H:%M)" || echo "  (sin cambios que subir)"
git push -q

echo "✓ Listo (Pages recompila en ~1-2 min)"
echo "  https://kekocham.github.io/viaje-cdmx/"
