# Chispa: cuentos personalizados

Piloto de la web donde una familia personaliza "Chispa y el imperio de las gatas" con sus niños, su mascota y su adulto, ve una vista previa y descarga el PDF. El alcance completo está en [BRIEF.md](BRIEF.md).

## Estado

| Fase | Estado |
| --- | --- |
| 1. Plan | Aprobado |
| 2. Motor de plantillas | Listo: motor, pruebas y cuento completo marcado (cap. 1 y 2; faltan las variantes que escribe la autora y la guía) |
| 3. Flujo sin base de datos | Listo: formulario, avatares y vista previa (datos solo en el navegador) |
| 4. PDF | Listo: PDF bajo pedido, bloqueado mientras haya [FALTA TEXTO]; versión de revisión con ?revision=1 |
| 5. Cuentas y datos | Pendiente |
| 6. Portada y capítulo gratis | Pendiente |
| 7. Publicación de prueba | Pendiente |

## Probar

Requiere Node 20 o superior.

```
npm install
npm run dev                 # web en http://localhost:3000
npm test                    # pruebas del motor, el borrador y los avatares
npm run test:e2e            # flujo completo en tamaño celular (Playwright)
```

El PDF se genera con Chromium. En el computador, indica tu Chrome con `CHROME_PATH`
(por ejemplo `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run dev`).
En Vercel se usa `@sparticuz/chromium` y no hay que configurar nada.

```
CHROME_PATH=/ruta/a/chrome npm test   # incluye las pruebas que generan el PDF de verdad
npm run typecheck
npm run revisar-plantillas  # errores y [FALTA TEXTO] por familia de prueba
```

## Dónde está cada cosa

- `content/imperio-gatas/`: plantillas del cuento, `libro.json` e ilustraciones. Guía de marcado en [content/LEEME-plantillas.md](content/LEEME-plantillas.md).
- `src/lib/template/`: el motor (parser, render y validador).
- `src/lib/story/`: datos de la familia, roles, personajes originales y catálogo de colores.
- `src/app/`: pantallas (libros, consentimiento, formulario por pasos, avatares, vista previa, mis datos).
- `src/lib/borrador/`: datos que llena la familia, validación y guardado en el navegador.
- `src/components/avatar/`: avatares SVG por capas.
- `src/lib/pdf/` y `src/app/api/pdf/`: el libro para imprimir y su generación en PDF.
- `tests/`: pruebas (Vitest), familias de prueba y flujo e2e (Playwright).
