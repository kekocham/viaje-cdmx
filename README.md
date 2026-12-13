# 🎊 Fin de año en CDMX 2026-2027

Itinerario público del viaje: **https://kekocham.github.io/viaje-cdmx/**

Sitio estático de una sola página (sin dependencias, sin build step, sin JS) generado
desde el módulo de Viajes de **demente**.

- 7 días · 27 dic 2026 → 2 ene 2027
- 41 actividades con horario, lugar, transporte, duración y costo
- Responsive (mobile-first) e imprimible

## Actualizar el itinerario

```bash
# 1. Editar la fuente de verdad
$EDITOR ../demente/src/data/viajes.js

# 2. Regenerar index.html
node build.mjs

# 3. Publicar (GitHub Pages recompila en ~1-2 min)
git commit -am "Actualiza itinerario" && git push
```

`build.mjs` lee `CDMX_TRIP` de `demente/src/data/viajes.js` y lo inyecta en la
plantilla. Si mueves el repo de demente, ajusta la constante `SRC`.
