# CLAUDE.md

Instrucciones para Claude (y cualquier colaborador) en este repositorio.

## Qué es

App para analizar la estabilidad de estratos de techo con el modelo de dovelas
(*voussoir beam*) de Diederichs y Kaiser (1999), con análisis de sensibilidad y Montecarlo.
`voussoir.py` y `Voussoir.ipynb` son la implementación inicial en Python; la rama
`python-original` conserva el repositorio anterior a la app.
Autor: Fernando García Bastante (Universidade de Vigo).

## Idioma y estilo

- Todo en **español**: interfaz, mensajes, README, comentarios, commits y PR.
- Exportaciones CSV con separador `;` y coma decimal (para Excel en español).
- Notación del artículo: luz s, espesor t, E, γ, σc, α (inclinación), φ, n, fm, B.L.
  (*buckling limit*), FS de aplastamiento, deslizamiento, pandeo y colapso.
- Mensajes de commit breves, en español, que digan qué cambia.
- Trabaja en una rama y abre un pull request; no hagas push directo a `main`.

## Arquitectura (no romper)

- **Un solo fichero, `app/voussoir_app.html`**, sin dependencias, sin conexión y sin paso
  de compilación. Debe abrirse con doble clic en ordenador, tableta o móvil.
- **Todo el cálculo está en `<script id="modelo">`**, que expone el objeto `Modelo`
  (`defaults`, `calcular`, `estadoCarga`, `rng`, `muestraParametros`, `preparaMuestreo`,
  `LAMBDA_MAX`…). Las pruebas extraen ese bloque y lo ejecutan en Node: debe seguir
  siendo JavaScript autónomo, sin acceso al DOM. La interfaz va en los otros `<script>`.
- El Montecarlo usa `Modelo.rng(semilla)` (mulberry32): misma semilla, mismo resultado.
  No uses `Math.random()` en el modelo (en la interfaz solo para ids de SVG).
- Los parámetros se guardan en `localStorage` y se exportan/importan en `.json`: si cambias
  la estructura del estado, mantén la compatibilidad con ficheros antiguos.
- `voussoir.py` es el programa original: no lo modifiques para que cuadre con la app.
  Diferencias conocidas que la app reproduce con opciones: cos α también en la sobrecarga
  (`surchCos`), coeficiente 7/9 de sobrecarga y σc/2 (`crushFactor: 0.5`).

## Pruebas

```bash
node tests/test_model.mjs        # réplica Python, FS de pandeo y colapso, B.L., estadística
node tests/compare_original.mjs  # 135 casos de voussoir.py, a precisión de máquina
node tests/compare_paper.mjs     # figuras 9–11 del artículo (tolerancia 5 %)
```

- Ejecuta las tres antes de proponer cualquier cambio en el modelo. Terminan con
  código 1 si algo falla. El CI (`.github/workflows/pruebas.yml`) las repite en cada PR.
- Ficheros de referencia (necesitan `numpy` y `pandas`):
  `python tests/reference_model.py > tests/reference_cases.json` y
  `python tests/run_original.py voussoir.py tests/original_cases.json`.
  El CI comprueba que regenerarlos no cambia nada; si cambias `reference_model.py`,
  regenera y sube el JSON en el mismo commit.
- No relajes tolerancias para que una prueba pase sin explicar por qué en el PR.

## Documentación

- `README.md`: mantener la cita de Diederichs y Kaiser (1999) y la sección «Comprobación».
- Imágenes del README en `images/`.
