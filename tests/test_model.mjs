// Contrasta el modelo JavaScript de app/voussoir_app.html con la réplica Python
// (tests/reference_cases.json) y comprueba las funciones estadísticas.
// Uso:  node tests/test_model.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'app', 'voussoir_app.html'), 'utf8');
const code = html.match(/<script id="modelo">([\s\S]*?)<\/script>/)[1];
const Modelo = new Function(code + '; return Modelo;')();
const cases = JSON.parse(readFileSync(join(here, 'reference_cases.json'), 'utf8'));

let fails = 0;
const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
function check(cond, msg) { if (!cond) { fails++; console.log('FALLO:', msg); } }

const defaults = Modelo.defaults();
cases.forEach((c, i) => {
  // la referencia replica el programa original: cos α también en la sobrecarga
  const p = Object.assign({}, defaults, { surchCos: true }, c.params);
  const r = Modelo.calcular(p), ref = c.result;
  check(r.status === ref.status, `caso ${i}: estado ${r.status} ≠ ${ref.status}`);
  check(r.unstable === ref.unstable, `caso ${i}: inestables ${r.unstable} ≠ ${ref.unstable}`);
  for (const k of ['fsCrush', 'fsSlide', 'fm', 'n', 'deflection']) {
    if (ref[k] === undefined) continue;
    check(close(r[k], ref[k]), `caso ${i}: ${k} ${r[k]} ≠ ${ref[k]}`);
  }
});
console.log(`${cases.length} casos contrastados con la referencia Python`);

// FS pandeo: para varios límites P, con carga ·λ(1−ε) el B.L. es < P y con ·λ(1+ε) es ≥ P
let nb = 0;
for (const P of [100, 80, 35, 10]) {
  cases.forEach((c, i) => {
    const p = Object.assign({}, defaults, c.params, { buckLimitPct: P });
    const r = Modelo.calcular(p), lam = r.fsBuck;
    check(r.buckling === (lam < 1), `P=${P} caso ${i}: pandeo ${r.buckling} y FS pandeo ${lam}`);
    check((r.bl >= P) === (lam < 1), `P=${P} caso ${i}: B.L. ${r.bl} y FS ${lam}`);
    if (lam >= Modelo.LAMBDA_MAX) return;
    const unst = (f) => Modelo.calcular(Object.assign({}, p, { gamma: p.gamma * f, gammaUp: p.gammaUp * f })).bl;
    check(unst(lam * (1 - 1e-3)) < P, `P=${P} caso ${i}: por debajo de λcrit=${lam} hay ${unst(lam * (1 - 1e-3))} inestables`);
    check(unst(lam * (1 + 1e-3)) >= P, `P=${P} caso ${i}: por encima de λcrit=${lam} hay ${unst(lam * (1 + 1e-3))} inestables`);
    nb++;
  });
  // FS pandeo decrece al bajar P
}
cases.forEach((c, i) => {
  const f = (P) => Modelo.calcular(Object.assign({}, defaults, c.params, { buckLimitPct: P })).fsBuck;
  check(f(10) <= f(35) && f(35) <= f(80) && f(80) <= f(100), `caso ${i}: FS pandeo no monótono con P`);
});
console.log(`FS pandeo comprobado en ${nb} combinaciones de caso y límite P`);

// Colapso inminente: FS colapso = FS pandeo con P = P_col; FS colapso ≥ FS pandeo; estado coherente
cases.forEach((c, i) => {
  const p = Object.assign({}, defaults, c.params);
  const r = Modelo.calcular(p);
  const ref = Modelo.calcular(Object.assign({}, p, { buckLimitPct: p.collapseLimitPct })).fsBuck;
  check(Math.abs(r.fsCollapse - ref) <= 2e-4 * Math.max(1, ref), `caso ${i}: FS colapso ${r.fsCollapse} ≠ ${ref}`);
  check(r.fsCollapse >= r.fsBuck * (1 - 2e-4), `caso ${i}: FS colapso ${r.fsCollapse} < FS pandeo ${r.fsBuck}`);
  check(r.collapse === (r.bl >= p.collapseLimitPct), `caso ${i}: estado de colapso`);
  const off = Modelo.calcular(Object.assign({}, p, { collapseOn: false }));
  check(isNaN(off.fsCollapse) && off.collapse === false && off.fsBuck === r.fsBuck, `caso ${i}: colapso desactivado`);
});
check(Modelo.validate(Object.assign({}, defaults, { collapseLimitPct: 30 })).indexOf('collapseLimitPct') >= 0, 'P_col ≤ P debe ser inválido');
check(Modelo.validate(Object.assign({}, defaults, { collapseOn: false, collapseLimitPct: 30 })).length === 0, 'P_col ignorado si está desactivado');
console.log('Colapso inminente comprobado');

// B.L. = 1 − (Nmax − Nmin) (fig. 8 del artículo): con valores de n con solución contiguos
// equivale al nº de n sin solución + 1 (100 si no hay ninguno)
cases.forEach((c, i) => {
  const p = Object.assign({}, defaults, c.params);
  for (const f of [0.5, 1, 1.5, 2, 3]) {
    const st = Modelo.estadoCarga(p, f), ok = st.cells.map((v, k) => v ? k : -1).filter(k => k >= 0);
    const contiguous = ok.length === 0 || ok[ok.length - 1] - ok[0] + 1 === ok.length;
    check(contiguous, `caso ${i} λ=${f}: valores de n con solución no contiguos`);
    check(st.bl === Math.min(100, st.unstable + 1), `caso ${i} λ=${f}: B.L. ${st.bl} frente a ${st.unstable} sin solución`);
  }
});
// Sobrecarga: ecs. 8 y 12 (γ·cos α + cs·q/T) y opción del programa original ((γ + cs·q/T)·cos α)
{
  const p = Object.assign({}, defaults), c = Math.cos(p.alpha * Math.PI / 180), q = p.gammaUp * p.hUp / p.t;
  check(close(Modelo.cargaEfectiva(p) * 1000, p.gamma * c + 7 / 9 * q, 1e-12), 'γe del artículo');
  check(close(Modelo.cargaEfectiva(Object.assign({}, p, { surchCos: true })) * 1000, (p.gamma + 7 / 9 * q) * c, 1e-12), 'γe del programa original');
  const h = Object.assign({}, p, { alpha: 0 });
  check(close(Modelo.cargaEfectiva(h), Modelo.cargaEfectiva(Object.assign({}, h, { surchCos: true })), 1e-14), 'sin inclinación ambas coinciden');
}
console.log('Buckling limit y carga efectiva comprobados');

// Estadística
check(close(Modelo.invNorm(0.975), 1.959963985, 1e-8), 'invNorm(0.975)');
check(close(Modelo.invNorm(1e-4), -3.719016485, 1e-7), 'invNorm(1e-4)');
const w = Modelo.wilson(10, 100);
check(close(w[0], 0.05523, 1e-3) && close(w[1], 0.17437, 1e-3), 'wilson(10,100) ' + w);
check(close(Modelo.spearman([1, 2, 3, 4], [10, 20, 30, 40]), 1), 'spearman monótona');
check(close(Modelo.spearman([1, 2, 3, 4], [4, 3, 2, 1]), -1), 'spearman inversa');

// Distribuciones: media y CoV muestrales
const g = Modelo.rng(1), N = 200000;
for (const [type, extra] of [['normal', {}], ['lognormal', {}], ['uniforme', { min: 80, max: 120 }], ['triangular', { min: 70, max: 130 }]]) {
  const d = Object.assign({ type, cov: 0.2 }, extra);
  let s = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const x = Modelo.muestrear(100, d, g, true); s += x; s2 += x * x; }
  const m = s / N, sd = Math.sqrt(s2 / N - m * m);
  const expSd = type === 'uniforme' ? 40 / Math.sqrt(12) : type === 'triangular' ? Math.sqrt((70 * 70 + 130 * 130 + 100 * 100 - 70 * 130 - 70 * 100 - 130 * 100) / 18) : 20;
  check(Math.abs(m - 100) < 0.3, `${type}: media ${m}`);
  check(Math.abs(sd - expSd) / expSd < 0.02, `${type}: desv. ${sd} (esperada ${expSd})`);
}

// Correlaciones (cópula gaussiana): ρ de Spearman obtenida = pedida y marginales conservadas
{
  const p = Modelo.defaults();
  const dists = { t: { type: 'normal', cov: 0.1 }, E: { type: 'lognormal', cov: 0.25 }, sigmaC: { type: 'lognormal', cov: 0.25 },
    phi: { type: 'uniforme', min: 30, max: 42 }, gamma: { type: 'triangular', min: 27, max: 31 } };
  const corr = { [Modelo.corrKey('E', 'sigmaC')]: 0.7, [Modelo.corrKey('t', 'phi')]: -0.4, [Modelo.corrKey('gamma', 'E')]: 0.3 };
  const sm = Modelo.preparaMuestreo(p, dists, corr), g = Modelo.rng(11), N = 40000;
  check(!sm.error, 'matriz válida: ' + sm.error);
  const X = {}; sm.keys.forEach(k => X[k] = []);
  for (let i = 0; i < N; i++) { const q = sm.sample(g); sm.keys.forEach(k => X[k].push(q[k])); }
  for (const [a, b] of [['E', 'sigmaC'], ['t', 'phi'], ['gamma', 'E'], ['t', 'E'], ['sigmaC', 'phi']]) {
    const target = corr[Modelo.corrKey(a, b)] || 0, got = Modelo.spearman(X[a], X[b]);
    check(Math.abs(got - target) < 0.02, `ρs(${a}, ${b}) = ${got.toFixed(3)}, pedida ${target}`);
  }
  const mean = v => v.reduce((x, y) => x + y, 0) / v.length, sd = v => { const m = mean(v); return Math.sqrt(mean(v.map(x => (x - m) ** 2))); };
  check(Math.abs(mean(X.E) / p.E - 1) < 0.01 && Math.abs(sd(X.E) / mean(X.E) - 0.25) < 0.01, 'marginal lognormal de E');
  check(Math.abs(mean(X.t) / p.t - 1) < 0.005 && Math.abs(sd(X.t) / mean(X.t) - 0.1) < 0.005, 'marginal normal de t');
  check(Math.min(...X.phi) >= 30 && Math.max(...X.phi) <= 42 && Math.abs(mean(X.phi) - 36) < 0.1, 'marginal uniforme de φ');
  check(Math.abs(mean(X.gamma) - (27 + 31 + 28.9) / 3) < 0.03, 'marginal triangular de γ');
  // matriz imposible: ρ12 = ρ13 = 0,9 y ρ23 = −0,9
  const bad = Modelo.preparaMuestreo(p, dists, { [Modelo.corrKey('E', 'sigmaC')]: 0.9, [Modelo.corrKey('E', 't')]: 0.9, [Modelo.corrKey('sigmaC', 't')]: -0.9 });
  check(!!bad.error, 'matriz no definida positiva detectada');
  check(!!Modelo.preparaMuestreo(p, dists, { [Modelo.corrKey('E', 'sigmaC')]: 1 }).error, 'ρ = 1 rechazado');
  // las correlaciones con parámetros fijos se ignoran
  check(!Modelo.preparaMuestreo(p, { E: dists.E }, corr).error, 'correlaciones con parámetros fijos ignoradas');
  console.log('Correlaciones comprobadas');
}

// Rendimiento orientativo
const t0 = Date.now();
for (let i = 0; i < 2000; i++) Modelo.calcular(Modelo.muestraParametros(defaults, { t: { type: 'normal', cov: 0.1 } }, g));
console.log(`2000 evaluaciones en ${Date.now() - t0} ms`);

console.log(fails ? `${fails} comprobaciones fallidas` : 'Todas las comprobaciones correctas');
process.exit(fails ? 1 : 0);
