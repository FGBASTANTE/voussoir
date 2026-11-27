// Contrasta el modelo de la app con los resultados publicados en Diederichs y Kaiser (1999),
// Int. J. Rock Mech. Min. Sci. 36, 97–117: texto y figuras 9, 10 y 11. Los valores de
// referencia de las figuras son lecturas de las gráficas (precisión ≈ ±3–5 %).
// Uso:  node tests/compare_paper.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'app', 'voussoir_app.html'), 'utf8');
const M = new Function(html.match(/<script id="modelo">([\s\S]*?)<\/script>/)[1] + '; return Modelo;')();
// viga horizontal, sin sobrecarga, γ = 0,03 MN/m³ (figs. 9–11)
const base = (o) => Object.assign(M.defaults(), { alpha: 0, gammaUp: 0, hUp: 0, gamma: 30, collapseOn: false }, o);
const BL = (o) => M.estadoCarga(base(o), 1).bl;
// valor crítico de `key` en el que B.L. alcanza P (bisección)
function critical(key, lo, hi, fixed, P, growsWithKey) {
  const f = (v) => BL(Object.assign({}, fixed, { [key]: v })) >= P;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (f(m) === growsWithKey) ? (hi = m) : (lo = m); }
  return (lo + hi) / 2;
}
let fails = 0;
const f2 = (v, d = 2) => v.toFixed(d).replace('.', ',');
function near(label, val, ref, tol) {
  const ok = Math.abs(val - ref) <= tol * Math.abs(ref);
  if (!ok) fails++;
  console.log(`${ok ? 'OK   ' : 'FALLO'} ${label}: app ${f2(val, 3)}  artículo ≈ ${f2(ref, 3)}  (tolerancia ${Math.round(tol * 100)} %)`);
}

console.log('Fig. 9 (T = 1 m): S/T en que empieza B.L. > 1 % y S/T crítico (B.L. = 100 %); N de equilibrio');
const fig9 = { 3: [12, 21.5], 10: [16, 28.5], 25: [21, 36], 33: [23, 38.5] };
for (const E in fig9) {
  near(`E = ${E} GPa, S/T crítico`, critical('s', 1, 80, { t: 1, E: E * 1000 }, 100, true), fig9[E][1], 0.04);
  near(`E = ${E} GPa, inicio de B.L.`, critical('s', 1, 80, { t: 1, E: E * 1000 }, 2, true), fig9[E][0], 0.10);
  near(`E = ${E} GPa, N de equilibrio con S/T = 5`, M.calcular(base({ s: 5, t: 1, E: E * 1000 })).n, 0.75, 0.02);
}

console.log('\nFig. 10 (luz 20 m): espesor con B.L. = 35 % (límite de plastificación)');
const fig10 = { 10: 0.84, 25: 0.60, 33: 0.55 };
for (const E in fig10) near(`E = ${E} GPa, T(B.L. = 35 %) m`, critical('t', 0.2, 3, { s: 20, E: E * 1000 }, 35, false), fig10[E], 0.05);

console.log('\nTexto y fig. 10: flecha/espesor en los límites (independiente de E, luz y espesor)');
for (const [P, ref] of [[35, 0.10], [80, 0.25]]) {
  const v = [];
  for (const E of [3, 10, 25, 50]) for (const T of [0.5, 1, 2]) {
    const s = critical('s', 1, 150, { t: T, E: E * 1000 }, P, true);
    v.push(M.calcular(base({ s: s * 0.99999, t: T, E: E * 1000 })).deflection / 1000 / T);
  }
  near(`B.L. = ${P} %, δ/T mínimo`, Math.min(...v), ref, 0.10);
  near(`B.L. = ${P} %, δ/T máximo`, Math.max(...v), ref, 0.10);
}

console.log('\nFig. 11 (E = 10 GPa): luz crítica en m');
const fig11 = [[2.5, 5, 34.8], [2.5, 10, 36.7], [2.5, 30, 44.5], [2.5, 35, 45.8], [2.16, 100, 50]];
for (const [T, P, ref] of fig11) near(`T = ${f2(T)} m, B.L. = ${P} %`, critical('s', 1, 120, { t: T, E: 10000 }, P, true), ref, 0.05);

console.log(fails ? `\n${fails} comprobaciones fuera de tolerancia` : '\nTodas las comprobaciones dentro de tolerancia');
process.exit(fails ? 1 : 0);
