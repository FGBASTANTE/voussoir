// Contrasta el modelo de la app con la salida del programa original voussoir.py
// (tests/original_cases.json, generado con tests/run_original.py).
// Uso:  node tests/compare_original.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'app', 'voussoir_app.html'), 'utf8');
const M = new Function(html.match(/<script id="modelo">([\s\S]*?)<\/script>/)[1] + '; return Modelo;')();
const cases = JSON.parse(readFileSync(join(here, 'original_cases.json'), 'utf8'));
const rel = (a, b) => Math.abs(a - b) / Math.max(1e-12, Math.abs(b));
let fails = 0, nok = 0, nnone = 0;
const maxd = { n: 0, fm: 0, fsCrush: 0, fsSlide: 0, deflection: 0 };
for (const c of cases) {
  const P = c.params, o = c.result;
  // el programa original aplica cos α también a la sobrecarga y usa σc/2
  const p = Object.assign(M.defaults(), { s: P.s, t: P.t, E: P.e, gamma: P.gamma, sigmaC: P.sigma_c, alpha: P.alpha,
    phi: P.fhi, gammaUp: P.upp_density, hUp: P.upp_thicker, surchCoef: 7 / 9, crushFactor: 0.5, surchCos: true });
  const r = M.calcular(p);
  if (o.fm === null) {                       // sin solución en el original
    nnone++;
    if (r.status !== 'pandeo') { fails++; console.log('FALLO: el original no tiene solución y la app sí', P); }
    continue;
  }
  nok++;
  const d = { n: rel(r.n, o.n), fm: rel(r.fm, o.fm), fsCrush: rel(r.fsCrush, o.fs_crush), fsSlide: rel(r.fsSlide, o.fs_sliding),
    deflection: rel(r.deflection, o.deflection * 1000) };
  for (const k in d) { maxd[k] = Math.max(maxd[k], d[k]); if (d[k] > 1e-10) { fails++; console.log(`FALLO ${k}`, P, d[k]); } }
  // el contador buck_limit del original empieza en 1: coincide con B.L. = 1 − (Nmax − Nmin)
  if (r.bl !== o.buck_limit) { fails++; console.log('FALLO B.L.', P, r.bl, o.buck_limit); }
}
console.log(`${nok} casos con solución y ${nnone} sin solución contrastados con voussoir.py`);
console.log('Máxima diferencia relativa:', Object.fromEntries(Object.entries(maxd).map(([k, v]) => [k, v.toExponential(1)])));
console.log(fails ? `${fails} comprobaciones fallidas` : 'Todas las comprobaciones correctas');
process.exit(fails ? 1 : 0);
