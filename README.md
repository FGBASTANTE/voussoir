
<p align="center">
  <img src="app/icono_dovela.svg" width="112" alt="Icono de la app: viga dovelada con el arco de compresión">
</p>

<h1 align="center">Dovelas: estabilidad de estratos de techo y análisis de sensibilidad</h1>

<p align="center"><b>Herramienta docente y de investigación</b> · modelo de dovelas de Diederichs y Kaiser (1999) · pandeo, aplastamiento y deslizamiento · sensibilidad y Montecarlo</p>

<p align="center">Fernando García Bastante · <a href="https://orcid.org/0000-0003-1974-1549">ORCID 0000-0003-1974-1549</a><br>
CINTECX, Universidade de Vigo · GESSMin · Escola de Enxeñaría de Minas e Enerxía</p>

<!-- PENDIENTE: cuando Zenodo asigne el DOI común a todas las versiones, sustituya YYYYYYYY y descomente:
<p align="center"><a href="https://doi.org/10.5281/zenodo.YYYYYYYY"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.YYYYYYYY.svg" alt="DOI 10.5281/zenodo.YYYYYYYY"></a></p>
-->

> **Aviso.** Herramienta docente y de investigación. Su uso y la interpretación de los
> resultados deben ser supervisados por un técnico competente. Se ofrece sin garantía de
> ningún tipo, y el autor no asume responsabilidad alguna por los resultados ni por el uso
> que se haga de ellos. No sustituye al estudio geotécnico ni al proyecto de sostenimiento
> de la excavación.

Aplicación para analizar la estabilidad del techo de excavaciones en macizos rocosos
resistentes y estratificados con el modelo de dovelas (*voussoir beam*) de Diederichs y
Kaiser (1999), y para estudiar la sensibilidad de los resultados frente a los parámetros
de entrada.

![Viga dovelada: estrato de techo que trabaja como arco de compresión](images/viga_dovelada.svg)

> M.S. Diederichs y P.K. Kaiser. *Stability of large excavations in laminated hard rock
> masses: the voussoir analogue revisited.* International Journal of Rock Mechanics and
> Mining Sciences 36 (1999) 97–117. https://doi.org/10.1016/S0148-9062(98)00180-6

## Uso

La aplicación es un único archivo, [`app/voussoir_app.html`](app/voussoir_app.html).
No necesita instalación, Python ni conexión a internet:

1. Descarga `app/voussoir_app.html`.
2. Ábrelo con doble clic en cualquier navegador actual (Chrome, Edge, Firefox o Safari),
   en ordenador, tableta o móvil.

Los parámetros se guardan en el navegador entre sesiones y se pueden exportar e importar
como archivo `.json`.

## Qué calcula

Para un estrato de luz *s* y espesor *t* que trabaja como arco de dovelas:

| Modo de fallo | Factor de seguridad |
|---|---|
| Pandeo (*snap-through*) | multiplicador de la carga γₑ que lleva al límite de pandeo |
| Colapso inminente (opcional) | multiplicador de la carga γₑ que lleva al límite de colapso |
| Aplastamiento | k<sub>c</sub>·σ<sub>c</sub> / f<sub>m</sub>, con k<sub>c</sub> = 0,5 por defecto para σ<sub>c</sub> de laboratorio (el artículo recomienda 1/3 a 1/2) |
| Deslizamiento en estribos | f<sub>m</sub>·n·tan φ / (γₑ·s) |

Además da la flecha en el centro, la tensión máxima f<sub>m</sub>, el espesor relativo de la
zona comprimida *n* y el número de valores de *n* sin arco estable.

**Criterio de pandeo.** Se usa el *buckling limit* del artículo (fig. 8):
B.L. = 1 − (N<sub>max</sub> − N<sub>min</sub>), donde N<sub>min</sub> y N<sub>max</sub> son los
valores extremos de *n* con arco estable. El estrato se considera inestable por pandeo
cuando B.L. alcanza un límite configurable: por defecto el 35 %, límite de plastificación
(inicio del comportamiento no lineal), que corresponde a una flecha de ≈ 0,1·T.

**Colapso inminente (opcional).** Un segundo límite de B.L., 80 % por defecto, marca el
colapso inminente (el artículo asocia B.L. = 80–100 % a una flecha de ≈ 0,25·T). Su factor de seguridad se define igual que el de pandeo, referido a ese límite,
y aparece en el resultado, el barrido, el ábaco (línea discontinua), la sensibilidad local
y Montecarlo. Se puede desactivar.

**Carga efectiva.** γₑ* = γ·cos α + 7q/(9T), con q = γ<sub>sup</sub>·h<sub>sup</sub> (ecs. 8 y 12).
Una opción permite aplicar cos α también a la sobrecarga, como el programa original en Python.

**Entradas.** Luz, espesor, módulo de deformación, peso específico, resistencia a compresión
simple, inclinación del estrato, ángulo de fricción en estribos y peso y espesor de la capa
superior. También son configurables el coeficiente de sobrecarga (7/9), el factor de
aplastamiento (0,5), los límites de pandeo y de colapso y los FS mínimos admisibles de cada modo.\
![dovela](images/abanico_de_deformadas.svg)\
## Pestañas

- **Resultado**: cálculo determinista. Un panel lateral con los parámetros y el resumen de
  los FS está visible desde todas las pestañas y se actualiza al escribir.
  Incluye un esquema de la viga dovelada (flecha, arco de compresión, empujes, cortantes y
  estabilidad de cada valor de n) con un multiplicador de carga λ para recorrer la carga
  hasta los límites de pandeo y de colapso.
- **Barrido**: variación de un parámetro en un rango, con los tres FS y la flecha.
- **Ábaco luz–espesor**: mapa del plano s–t con el modo de fallo que gobierna, si cumple o no
  los FS mínimos, e isolíneas del FS gobernante, de cada FS o de la flecha.
- **Sensibilidad local**: diagramas tornado y spider y elasticidades (ΔY/Y)/(ΔX/X) con
  variaciones de ±Δ %.
- **Montecarlo**: distribuciones fija, normal, lognormal, uniforme o triangular para cada
  parámetro, con correlaciones opcionales entre parámetros (coeficientes de Spearman,
  cópula gaussiana); abanico con las deformadas de los casos simulados, coloreadas por estado; probabilidad de fallo por modo con intervalo de confianza de Wilson e índice β;
  histogramas, estadísticos y correlación de rangos de Spearman como sensibilidad global.
- **Ayuda**: significado de cada parámetro y resultado, el FS de pandeo y de colapso, y los
  conceptos estadísticos (probabilidad de fallo, intervalo de Wilson, índice β, correlaciones).
- **Modelo y supuestos**: formulación, criterios, valores de referencia y limitaciones.    

  ![montecarlo](images/sim_mont.png)\

## Exportación

- Tablas y muestras a CSV (separador `;`, coma decimal), listas para Excel.
- Cada gráfico se descarga en PNG o SVG, con ancho y alto en cm, resolución de 150, 300 o
  600 ppp, fondo blanco o transparente y título opcional. El PNG lleva grabada la
  resolución, de modo que Word o LaTeX lo insertan al tamaño elegido.

## Comprobación

Los cálculos se contrastan con el programa original en Python y con el artículo:

- `tests/compare_original.mjs`: compara la app con la función `z()` de `voussoir.py`
  ejecutada en 135 casos (`tests/run_original.py` genera `tests/original_cases.json`).
  Coinciden n, f<sub>m</sub>, factores de seguridad, flecha y B.L. a precisión de máquina.
- `tests/compare_paper.mjs`: reproduce resultados de Diederichs y Kaiser (1999): luces y
  espesores críticos de las figuras 9, 10 y 11, N de equilibrio (0,75) y la flecha en los
  límites (≈ 0,1·T con B.L. = 35 % y ≈ 0,25·T con B.L. = 80 %).
- `tests/test_model.mjs`: contrasta con la implementación de referencia
  `tests/reference_model.py`, comprueba los FS de pandeo y colapso, la definición de B.L.,
  la carga efectiva, las funciones estadísticas y los generadores de distribuciones.

```
python tests/reference_model.py > tests/reference_cases.json
python tests/run_original.py voussoir.py tests/original_cases.json
node tests/test_model.mjs
node tests/compare_original.mjs
node tests/compare_paper.mjs
```

GitHub Actions (`.github/workflows/pruebas.yml`) repite todas estas comprobaciones en cada
pull request y en cada cambio de `main`, y verifica que los ficheros de referencia de `tests/`
coinciden con los que generan los scripts de Python. Las convenciones del proyecto para
colaboradores, incluido Claude, están en [`CLAUDE.md`](CLAUDE.md).

## Implementación en Python

`voussoir.py` y `Voussoir.ipynb` contienen la implementación inicial en Python, con un
análisis de sensibilidad frente al espesor. La rama
[`python-original`](https://github.com/FGBASTANTE/voussoir/tree/python-original)
conserva el repositorio tal como estaba antes de la aplicación.

## Referencias

- Diederichs, M.S. y Kaiser, P.K. (1999). Stability of large excavations in laminated hard
  rock masses: the voussoir analogue revisited. *Int. J. Rock Mech. Min. Sci.* 36, 97–117.
- Hutchinson, D.J. y Diederichs, M.S. (1996). *Cablebolting in Underground Mines*.
  BiTech Publishers.
- Beer, G. y Meek, J.L. (1982). Design curves for roofs and hanging walls in bedded rock
  based on voussoir beam and plate solutions. *Trans. Inst. Min. Metall.* 91, A18–A22.

## Cómo citar

Si utiliza este software en un trabajo docente o de investigación, cítelo con los datos de
[`CITATION.cff`](CITATION.cff). GitHub los ofrece en formato APA y BibTeX con el botón
«Cite this repository» de la columna derecha.

> García Bastante, F. (2026). *Dovelas: estabilidad de estratos de techo y análisis de
> sensibilidad (voussoir)* (versión 1.0.0) [Software]. https://github.com/FGBASTANTE/voussoir

```bibtex
@software{garcia_bastante_2026_voussoir,
  author  = {García Bastante, Fernando},
  title   = {Dovelas: estabilidad de estratos de techo y análisis de sensibilidad (voussoir)},
  version = {1.0.0},
  year    = {2026},
  url     = {https://github.com/FGBASTANTE/voussoir}
}
```

Cite también el modelo en que se basa: Diederichs y Kaiser (1999), véase [Referencias](#referencias).

<!-- PENDIENTE: cuando Zenodo asigne el DOI, añádalo a la cita y al BibTeX (publisher = {Zenodo}, doi = {...}). -->

## Licencia

MIT. Véase [LICENSE](LICENSE).
