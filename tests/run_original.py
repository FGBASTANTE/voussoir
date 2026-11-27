"""Ejecuta la función z() del programa original voussoir.py (sin cambiar de directorio,
exportar a Excel ni dibujar) para una batería de casos y guarda los resultados en JSON.

Uso:  python tests/run_original.py voussoir.py tests/original_cases.json
"""
import json, sys, itertools
import numpy as np
src = open(sys.argv[1], encoding='utf-8').read()
cut = src.index('# Se corren las funciones')          # quita la ejecución final
src = src[:cut].replace("os.chdir(W_D)", "pass")
BASE = dict(s=14, t=0.5, e=19900, gamma=28.9, sigma_c=95, alpha=18, fhi=36, upp_density=25.9, upp_thicker=1)
cases = []
for t in np.linspace(0.5, 0.75, 50):                  # barrido original del script
    cases.append(dict(BASE, t=float(t)))
for s_, e_, a_, ud, ut in itertools.product([8, 14, 20], [5000, 19900, 40000], [0, 18, 45], [25.9], [0, 1, 3]):
    cases.append(dict(BASE, s=s_, e=e_, alpha=a_, upp_density=ud, upp_thicker=ut))
for t in [0.2, 0.3, 1.0, 2.0]:
    cases.append(dict(BASE, t=t))
out = []
for c in cases:
    ns = {}
    code = src
    for k, v in c.items():   # sustituye los datos de entrada del script
        import re
        code = re.sub(r'^%s\s*=\s*[^#\n]+' % k, '%s = %r ' % (k, v), code, count=1, flags=re.M)
    with np.errstate(divide='ignore', invalid='ignore'):
        exec(compile(code, 'voussoir_original.py', 'exec'), ns)
        r = ns['z'](c['t'])
    keys = ['n', 'zo', 'z_chk', 'z', 'fm', 'fav', 'buck_limit', 'fs_crush', 'fs_sliding', 'deflection']
    out.append(dict(params=c, result={k: (None if not np.isfinite(v) else float(v)) for k, v in zip(keys, r)}))
json.dump(out, open(sys.argv[2], 'w'), indent=0)
print(len(out), 'casos')
