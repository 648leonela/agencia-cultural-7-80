# Pendientes del sitio web Siete Ochenta

Lista de lo que falta por hacer o confirmar. Al completar un punto, márcalo con `[x]`.

## Datos que hay que confirmar o reemplazar

- [x] **Teléfono de contacto.** Ya muestra el número real: +57 321 751 0352.
- [x] **Enlace de Facebook.** Los botones de Facebook ya llevan a https://www.facebook.com/acsieteochenta.
- [x] **Descripción para Google del inicio.** Ya describe el trabajo de la Agencia en arte, cultura y comunidad.
- [x] **Enlaces de Transparencia.** Los 6 documentos del pie de página (Estatutos, Informe de
  gestión, Estados financieros, Política de salvaguarda, Política PEAS y Tratamiento de datos
  personales) ya enlazan a sus archivos públicos en Google Drive y se abren en una pestaña nueva.
- [ ] **Logos de aliados de Refugios Culturales.** Ya tienen logo Machis Entrelazadas, Sueños de
  Amor, El Pozo de la Felicidad e Intégrate. Faltan 4, que hoy se muestran solo con su nombre:
  Mujeres Empoderadas del Golfo, Corporación Sembrando Saberes para la Paz, Colectivo Juventud
  Positiva y Alcaldía de Soledad. Al recibirlos, guardarlos en `img/aliados/` (formato WebP) y
  agregarlos también a la franja de Aliados del inicio.
- [ ] **Frases nuevas de "Nuestra historia".** Revisar y aprobar los textos emotivos que se
  agregaron: "Una historia escrita a muchas manos", el manifiesto ("Detrás de cada cifra…"),
  la frase sobre la foto ("Cada dibujo, cada canción…") y el agradecimiento final.

## Contenido por completar

- [ ] **Arte, Cultura y Protección en "Nuestra historia".** La página `nuestra-historia.html`
  solo cuenta Casa Tricolor y Refugios Culturales. Falta el texto de esta iniciativa.
- [ ] **Video para Arte, Cultura y Protección.** Las galerías de Casa Tricolor y Refugios tienen
  video de YouTube; la de Arte, Cultura y Protección todavía no.
- [x] **Foto para la tarjeta de Casa Tricolor en el inicio.** Ya tiene la foto de los niños con los cuatros.
- [ ] **Texto repetido en Casa Tricolor.** La etiqueta del encabezado ("Formación artística e
  integración comunitaria") y el subtítulo ("Infancias, formación artística e integración
  comunitaria") dicen casi lo mismo. Cambiar uno de los dos.

## Fotos con baja resolución

- [ ] **Encabezado de Refugios Culturales** (`img/refugios-baile-barrio.webp`): la foto original
  mide solo 556 px de ancho y se ve algo borrosa en pantallas grandes. Conseguir la foto en
  tamaño original.
- [ ] **Tarjeta de Arte, Cultura y Protección** (`img/proteccion-fotografia.webp`): la original
  mide 622 px. Funciona bien en la tarjeta, pero conviene tener una versión más grande.

## Revisiones después de publicar

- [ ] **Probar los videos de YouTube con el sitio publicado.** Al abrir las páginas con doble
  clic desde el computador, YouTube puede mostrar un error; publicado en internet debería
  reproducirse bien.
- [ ] **Medir la velocidad en un celular real** (por ejemplo con PageSpeed Insights) una vez
  publicado el sitio.
- [ ] **Cambiar la versión de estilos al hacer cambios grandes.** Las páginas cargan
  `css/style.css?v=2.4` y `js/main.js?v=2.4`. Al modificar esos archivos, subir el número
  (por ejemplo `v=2.5`) en las 7 páginas para que los visitantes no vean la versión guardada.

## Cómo están organizadas las imágenes

- `img/`: versiones para computador.
- `img/movil/`: versiones para celular (hasta 768 px de ancho), con la misma estructura de carpetas.
- `img/movil/portadas/`: fondos de encabezado recortados en vertical para celular.
- Al agregar una foto nueva, crear también su versión en `img/movil/` con el mismo nombre
  y envolverla en `<picture>` como las demás. Los fondos de encabezado se cambian en
  `css/style.css`, en el bloque "IMÁGENES PARA CELULAR".
- `img/logo.png` es el archivo original del logo; el sitio usa `img/logo.webp`.
