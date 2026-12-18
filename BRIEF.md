# Brief para Claude Code: web de cuentos personalizados Chispa

Dec 17, 2026 · @Rocio Ramirez Morales

## Resumen

Construir la primera versión de una web donde una familia personaliza el cuento “Chispa y el imperio de las gatas” con los datos de sus hijos y su mascota, ve una vista previa y descarga el libro en PDF. Esta versión sirve para probar con 5 a 10 familias si el producto les gusta y si pagarían por él.

**Entra en esta versión:**

- Portada de la web con el primer capítulo gratis.
- Formulario de personalización por pasos.
- Creador de avatar simple, eligiendo entre opciones dibujadas.
- Vista previa de tres páginas personalizadas.
- Descarga del libro completo en PDF.
- Panel mínimo para que la familia vea y borre sus datos.

**Queda fuera de esta versión:**

- Pagos. Se reemplazan por un botón “Quiero comprarlo” que registra el interés y el formato elegido.
- Generación de texto o ilustraciones con IA.
- Subir fotos.
- Libro impreso.
- Otros libros de la saga, el tutor de estudio y el juego de preguntas.

## Contexto del producto

Chispa es una saga de cuentos para niños de 6 a 11 años que enseña a convivir con la inteligencia artificial. Los protagonistas son tres hermanos, dos gatas y Chispa, una asistente de IA entusiasta que a veces se equivoca. Cada libro trata un tema humano frente a la IA: saber qué se quiere lograr, revisar lo que dice la IA, cuidar lo propio, aprender con esfuerzo y pedir permiso.

La personalización reemplaza a los personajes por los niños, la mascota y el adulto de cada familia, manteniendo la trama y la lección. Lo que hace especial al cuento son los detalles de la familia: en qué es bueno cada niño, una frase que alguien repite en la casa, las mañas de la mascota.

**En qué se diferencia de otras apps de cuentos con IA:**

- La historia la escribe una autora y es fija. Solo cambian los detalles de la familia.
- No se suben fotos de niños. Cada familia arma avatares dibujados.
- Cada libro trae una guía corta para conversar en familia.
- Los cuentos son parte de una plataforma que más adelante suma un tutor de estudio gratuito y otros proyectos creativos, todos con el mismo método: primero piensa el niño, después ayuda Chispa y al final el niño revisa lo que hizo Chispa.

## Referencia de flujo: Bookidz

Bookidz (bookidz.app) se usa solo como referencia del ritmo y el orden del flujo. No se copia su diseño, sus textos, sus ilustraciones ni su marca.

| Elemento de Bookidz | Qué hacemos en Chispa |
| --- | --- |
| Portada ilustrada con una frase grande y botones de descarga | Portada con el mundo de Chispa (el living, las gatas, la tablet) y un botón para leer el primer capítulo gratis |
| La página avanza por “Capítulos” | Lo tomamos: la portada se recorre como un libro, en capítulos cortos |
| Tres pasos: Imagina, Personaliza, Disfruta | Tres pasos propios: Elige el libro, Cuéntanos de tu familia, Lean juntos |
| El padre escribe la idea de la historia | No va. La historia es fija. La familia aporta detalles, no la trama |
| Subir una foto del niño | No va. La familia arma un avatar eligiendo pelo, piel, ojos y ropa |
| Elegir un estilo artístico con nombre de un estudio de animación | No va. Hay un solo estilo propio de la saga |
| Comparación antes y después de la foto | Se reemplaza por una vista previa: la misma página con los personajes originales y con la familia |
| Abuelo, mascota y protagonista en la historia | Lo tomamos: varios niños, una mascota y un adulto de la casa |

## Flujo y pantallas

1. **Portada.** Ilustración del mundo de Chispa, título, una frase que explica el producto y dos botones: “Leer el primer capítulo gratis” y “Personalizar el cuento”. Más abajo, en capítulos cortos: cómo funciona en tres pasos, qué aprende el niño, una vista previa de ejemplo y preguntas frecuentes (privacidad incluida).
2. **Capítulo gratis.** El primer capítulo con los personajes originales, en formato de lectura cómoda en celular y en computador. Al final, un botón para personalizar.
3. **Elegir el libro.** En esta versión hay un solo libro. La pantalla igual se diseña como catálogo para sumar más títulos después.
4. **Cuéntanos de tu familia.** Un formulario por pasos, con una pregunta por pantalla y barra de avance:
   1. ¿Quién narra la historia? Nombre, edad y si es niño o niña.
   2. Hermanos, primos o amigos que aparecen (de 0 a 2). Para cada uno: nombre, edad, si es niño o niña y en qué es bueno (lista con opciones y campo libre).
   3. En qué es bueno el narrador.
   4. La mascota: especie (gato, perro u otra), nombre, si es macho o hembra, color y una maña. Opción “No tenemos mascota”, que usa a las gatas originales.
   5. El adulto de la casa: cómo le dicen los niños (mamá, papá, abuela, tía u otro).
   6. Una frase o chiste que se repite en la familia (opcional, con ejemplos).
5. **Arma los avatares.** Para cada niño: color de piel, pelo (forma y color), ojos, anteojos sí o no, y color de la ropa. Para la mascota: especie y color. Se elige entre opciones dibujadas y se ve el resultado al tiro.
6. **Vista previa.** Tres páginas del libro ya personalizadas: la portada con los avatares, una página de texto y una ilustración. Botón para volver a editar cualquier dato.
7. **Descarga.** El PDF del libro completo, con la guía para conversar en familia al final. Debajo, el botón “Quiero comprarlo” con los formatos posibles (digital, kit familia, impreso) para registrar el interés.
8. **Mis datos.** La familia ve lo que guardó, lo edita o lo borra todo con un botón.

## Plantillas del cuento y modelo de datos

El texto del cuento vive en archivos de plantilla con marcadores. La web reemplaza los marcadores con los datos de la familia. No se genera texto con IA.

### Roles del cuento

| Rol | Personaje original | Qué hace en la historia |
| --- | --- | --- |
| narrador | Matías | Cuenta la historia y propone la idea del imperio |
| hermano1 | Javiera | Revisa la seguridad y el diseño |
| hermano2 | Luciano | Revisa las medidas y las fracciones |
| mascota1 | Mandarina | Se sienta encima de todo |
| mascota2 | Celeste | Prefiere los lugares tranquilos |
| adulto | Mamá (“la Ma”) | Pone los límites de la casa |
| asistente | Chispa | Fijo, no se personaliza |

Si la familia tiene menos hermanos o una sola mascota, los roles que faltan se cubren con los personajes originales (por ejemplo, la gata Celeste aparece como “la gata de la vecina”) o con bloques de texto alternativos que la autora escribe.

### Sintaxis de los marcadores

- Variables: `{{narrador.nombre}}`, `{{mascota1.nombre}}`, `{{adulto.apodo}}`, `{{familia.frase}}`.
- Género gramatical: `{{g:mascota1|gata|gato}}`, `{{g:hermano1|la|el}}`, `{{g:narrador|cansada|cansado}}`. Elige la primera forma si el personaje es femenino y la segunda si es masculino. El español lo necesita en artículos, adjetivos y sustantivos, así que esto es obligatorio.
- Especie de la mascota: `{{especie:mascota1|gata|perrita|mascota}}` para que “gata naranja” pueda pasar a “perrita café”.
- Bloques condicionales: `{{#si hermano2}} ... {{/si}}` para el texto que solo aparece si existe ese rol, y `{{#sino}}` para la alternativa.
- Fortalezas: las escenas de revisión (medidas, mapas, seguridad) se asignan al niño cuya fortaleza calza mejor. Si nadie calza, se usa el orden por defecto: narrador, hermano1, hermano2. Adaptar las escenas a cualquier fortaleza queda para una fase posterior.

La web debe validar que la plantilla no deje marcadores sin reemplazar y que todos los géneros concuerden. Los textos de la plantilla los escribe y revisa la autora. Claude Code prepara el formato y un ejemplo con el primer capítulo, y la autora completa el resto.

### Ilustraciones

- En esta versión, las ilustraciones interiores son las originales del libro y no se personalizan.
- Los avatares de la familia aparecen en la portada, en una página de presentación de los personajes y en una página final del tipo “Este libro es de...”.
- Los avatares se arman con capas SVG (cara, pelo, ojos, ropa), para que cualquier combinación se vea bien.

### Modelo de datos

| Entidad | Campos principales |
| --- | --- |
| Familia | id, correo del adulto, consentimiento (fecha y texto aceptado), fecha de creación |
| Niño | id, familia, rol, nombre, edad, género gramatical, fortalezas, avatar (opciones elegidas) |
| Mascota | id, familia, rol, nombre, especie, género, color, maña |
| Adulto | familia, apodo |
| Libro | id, título, versión de la plantilla |
| Personalización | id, familia, libro, frase familiar, estado (borrador o terminada), fecha |
| Interés de compra | personalización, formato elegido, fecha |

No se guardan apellidos, direcciones, colegios, fotos ni fechas de nacimiento. La edad es un número.

## Privacidad y seguridad

La web trata datos de niños, así que la privacidad es parte del diseño desde el primer día y debe considerar la Ley 21.719 de protección de datos personales de Chile.

- **Solo adultos.** La cuenta la crea un adulto con su correo. Antes de ingresar datos de niños, acepta un texto de consentimiento claro, que se guarda con fecha.
- **Datos mínimos.** Solo nombre de pila, edad, género gramatical, fortalezas y avatar. Nada de fotos, apellidos, direcciones, colegios ni fechas de nacimiento.
- **Borrar todo.** Un botón en “Mis datos” borra la familia y todos sus datos de forma definitiva, con una confirmación dentro de la página.
- **Sin terceros.** Sin píxeles publicitarios ni herramientas de analítica que identifiquen personas. Si se mide uso, que sea agregado y sin datos de los niños.
- **PDF privado.** El PDF se genera bajo pedido y se descarga directo. Si se guarda en el servidor, con enlaces que expiran.
- **Seguridad básica.** Variables de entorno para las claves, nada de claves en el código, conexión cifrada y validación de todos los campos.
- **Textos legales.** Páginas de política de privacidad y términos con un borrador simple, marcado para revisión de un abogado antes de lanzar.

## Dirección visual

- **Mundo propio.** El living de la familia, las gatas, la tablet de Chispa, mapas y banderas de papel. Nada de castillos, unicornios ni la estética de otras apps.
- **Colores.** Base cálida para lectura (crema o blanco), con un azul profundo como color principal, el naranjo de la Mandarina como color de acento y un amarillo para Chispa. Debe funcionar en modo claro y oscuro.
- **Tipografía.** Una fuente redonda y amistosa para títulos y una muy legible para el texto del cuento, con tamaño grande para lectura en voz alta.
- **Chispa.** Un solo diseño fijo: una tablet con cara amable y una chispa. No se parece a ninguna marca real.
- **Ilustraciones.** Las del primer libro mientras se define el estilo final de la saga (se está evaluando tinta con acuarela).
- **Accesibilidad.** Botones grandes, buen contraste, navegación con teclado y textos alternativos en las imágenes.
- **Celular primero.** La mayoría de las familias va a entrar desde el teléfono.

## Stack técnico sugerido

Es una sugerencia. Claude Code puede proponer otra si la justifica.

| Pieza | Sugerencia | Por qué |
| --- | --- | --- |
| Web | Next.js con TypeScript | Web y servidor en un solo proyecto |
| Estilos | Tailwind CSS | Rápido de ajustar |
| Base de datos y cuentas | Supabase (Postgres y acceso por correo con enlace mágico) | Sin contraseñas y fácil de borrar datos por familia |
| PDF | Generación en el servidor a partir de HTML, con fuentes e imágenes incluidas | El PDF se ve igual que la vista previa |
| Plantillas | Archivos Markdown con marcadores, versionados en el repositorio | La autora los edita sin tocar código |
| Avatares | Componentes SVG por capas | Se ven bien en pantalla y en el PDF |
| Publicación | Vercel | Ya hay cuenta conectada |

Idioma de la interfaz: español de Chile. El código y los nombres técnicos pueden ir en inglés.

## Criterios de aceptación

La versión está lista cuando:

- [ ] Una familia completa el flujo desde la portada hasta la descarga del PDF en menos de 10 minutos, desde el celular.
- [ ] El PDF no tiene ningún marcador sin reemplazar.
- [ ] Los géneros concuerdan en todos los casos de prueba: niña narradora, niño narrador, mascota macho y hembra, perro en vez de gata.
- [ ] Funciona con 1, 2 y 3 niños, y con 0, 1 y 2 mascotas.
- [ ] La vista previa y el PDF muestran el mismo texto.
- [ ] Los avatares se ven bien en todas las combinaciones de opciones.
- [ ] El botón “Borrar todo” elimina la familia y todos sus datos, comprobado en la base de datos.
- [ ] No hay campos para subir fotos ni para datos que no estén en el modelo.
- [ ] La portada y el capítulo gratis cargan bien en un celular con conexión lenta.
- [ ] Existen pruebas automáticas para el reemplazo de marcadores y la concordancia de género.

## Cómo trabajar: instrucciones para Claude Code

Copia este documento en la carpeta del proyecto como `BRIEF.md` y pídele a Claude Code que lo lea antes de empezar.

**Orden de trabajo:**

1. **Plan.** Lee el brief completo y propón un plan con la estructura del proyecto, las pantallas y las decisiones técnicas. No escribas código hasta que el plan esté aprobado.
2. **Plantillas primero.** Construye el motor de plantillas (marcadores, género, especie y bloques condicionales) con sus pruebas, usando el primer capítulo como ejemplo. Es la pieza más delicada y todo lo demás depende de ella.
3. **Flujo sin base de datos.** Arma el formulario, los avatares y la vista previa guardando los datos solo en el navegador, para probar la experiencia rápido.
4. **PDF.** Genera el PDF a partir de la vista previa.
5. **Cuentas y datos.** Suma el acceso por correo, la base de datos, el consentimiento y el botón de borrar todo.
6. **Portada y capítulo gratis.**
7. **Publicación de prueba** en un enlace privado para las familias del piloto.

**Reglas para Claude Code:**

- Pregunta antes de agregar cualquier dependencia de pago o servicio externo.
- No inventes texto del cuento. Si falta texto de la plantilla, deja un marcador visible `[FALTA TEXTO: ...]` y avísale a la autora.
- No copies el diseño, los textos ni las imágenes de Bookidz u otras apps.
- Al terminar cada fase, muestra cómo probarla y qué quedó pendiente.

**Archivos que entrega la autora:**

- El PDF actual de “Chispa y el imperio de las gatas” (versión 2), con su texto y sus ilustraciones.
- Los perfiles de los personajes y las reglas de la saga.
- Más adelante, el texto del cuento marcado con los roles de la plantilla.
