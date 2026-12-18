# Cómo marcar el cuento (guía para la autora)

El texto del cuento vive en archivos `.md` dentro de `content/<libro>/`. La web reemplaza los marcadores con los datos de cada familia. Nunca escribe texto nuevo: si falta una variante, se deja un aviso `[FALTA TEXTO: …]` y el libro no se puede descargar hasta que esté escrito.

`cap-01.md` es el ejemplo completo. Con la familia original (Matías, Javiera, Luciano, Mandarina, Celeste y la Ma) reproduce el texto del PDF v2 palabra por palabra.

## Formato básico

- Un párrafo por bloque, separado por una línea en blanco.
- Ilustración: `![Pie de la ilustración](ilustraciones/img-005.jpg)` en su propia línea.
- Título: `# Capítulo 2`.
- Nota que no aparece en el libro: `{{! nota }}`.

## Roles

| Rol | Original | Campos |
| --- | --- | --- |
| `narrador` | Matías | `nombre`, `llamado`, `edad`, `fortaleza` |
| `hermano1` | Javiera | lo mismo + `vinculo` (hermana, prima, amiga), `mellizo`, `relleno` |
| `hermano2` | Luciano | lo mismo que hermano1 |
| `mascota1` | Mandarina | `nombre`, `color`, `colorId`, `especie`, `mana`, `relleno` |
| `mascota2` | Celeste | lo mismo (siempre gato) |
| `adulto` | la Ma | `apodo` (Ma, Pa, Abu), `relacion` (mamá, papá, abuela) |
| `familia` | — | `frase` (si la familia no escribe una, se usa "Sandía con almendras.") |
| `ninos` | los tres niños juntos | solo género: femenino si todas son niñas |
| `mascotas` | las dos mascotas juntas | género y especie del grupo |

`llamado` es el apodo del niño si la familia lo dio ("Javi"), o su nombre. `relleno` es verdadero cuando la familia no tenía ese niño o mascota y el rol lo cubre el personaje original (los niños llegan como primos).

## Marcadores

| Para | Se escribe | Resultado |
| --- | --- | --- |
| Un dato | `{{hermano2.nombre}}` | Luciano |
| Género | `{{g:mascota1\|sentada\|sentado}}` | femenina primero, masculina después |
| Especie | `{{especie:mascota1\|gata/gato\|perrita/perrito\|*}}` | gato, perro u otra; cada una con forma femenina/masculina. `*` = la palabra que escribió la familia ("coneja") |
| Si existe | `{{#si hermano2}} … {{/si}}` | solo si la familia entregó a ese niño |
| Si se cumple | `{{#si hermano1.mellizo}} … {{#sino}} … {{/si}}` | bloque alternativo |
| Comparar | `{{#si mascota1.especie == perro}}` o `!=` | |
| Negar | `{{#si !hermano1.mellizo}}` | |

Si una forma sirve para ambos géneros, se escribe una sola: `{{especie:mascotas|gatuno|perruno|animal}}`.

## Revisar

```
npm run revisar-plantillas
```

Muestra errores con número de línea y, para cada familia de prueba, qué `[FALTA TEXTO]` quedan. Con `-- --md revision.md` además escribe el capítulo personalizado para cada familia, para leerlo.
