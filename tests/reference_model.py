"""
Réplica de referencia del algoritmo de voussoir.py (Diederichs y Kaiser, 1999),
sin variables globales, para contrastar la implementación JavaScript de la app.

Uso:  python reference_model.py  > reference_cases.json
"""
import json
import numpy as np


def voussoir(p):
    s, t, e = p["s"], p["t"], p["E"]
    alpha = np.radians(p["alpha"])
    phi = np.radians(p["phi"])
    surcharge = p["surchCoef"] * p["gammaUp"] * p["hUp"] / t
    gamma_e = (p["gamma"] + surcharge) * np.cos(alpha) / 1000  # MN/m3

    best = None
    unstable = 0
    for i in range(1, 101):          # n = 0.01 ... 1.00
        n = i / 100
        zo = t * (1 - 2 / 3 * n)
        L = s + 8 / (3 * s) * zo**2
        dl, inc_dl, ok, it = 0.0, 1.0, True, 0
        while inc_dl > 1e-7 and it < 1000:
            it += 1
            z_chk = 8 / (3 * s) * zo**2 - dl
            if z_chk < 0:
                ok = False
                break
            z = np.sqrt(3 * s / 8 * z_chk)
            fm = gamma_e * s**2 / (4 * n * z) if z > 0 else np.inf
            fav = fm / 3 * (2 / 3 + n)
            dlp = dl
            dl = fav / e * L
            inc_dl = dl - dlp
        if not ok or not np.isfinite(fm):
            unstable += 1
            continue
        if best is None or fm < best["fm"]:
            best = dict(n=n, z0=zo, z=z, fm=fm)

    if best is None:
        return dict(status="pandeo", fsCrush=0.0, fsSlide=0.0, unstable=unstable)
    fs_crush = p["crushFactor"] * p["sigmaC"] / best["fm"]
    fs_slide = best["fm"] * best["n"] * np.tan(phi) / (gamma_e * s)
    return dict(status="ok", n=best["n"], fm=best["fm"], fsCrush=fs_crush,
                fsSlide=fs_slide, deflection=(best["z0"] - best["z"]) * 1000,
                unstable=unstable)


BASE = dict(s=14, t=0.5, E=19900, gamma=28.9, sigmaC=95, alpha=18, phi=36,
            gammaUp=25.9, hUp=1, surchCoef=7 / 9, crushFactor=0.5)

if __name__ == "__main__":
    cases = []
    for t in np.linspace(0.5, 0.75, 6):
        cases.append(dict(BASE, t=float(t)))
    cases += [dict(BASE, s=25), dict(BASE, s=40), dict(BASE, E=5000),
              dict(BASE, s=30, t=0.3, E=3000), dict(BASE, hUp=0),
              dict(BASE, alpha=0, phi=25), dict(BASE, s=18, t=0.8),
              dict(BASE, E=10000, t=0.7), dict(BASE, crushFactor=1.0)]
    out = [dict(params=c, result=voussoir(c)) for c in cases]
    print(json.dumps(out, indent=1))
