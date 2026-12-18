# Invitación web · Astrid & Daniel

Versión web para celular basada en el diseño de la invitación de Canva. La invitación existente del repositorio se conserva sin cambios; esta versión vive en su propia carpeta.

## Experiencia de apertura

Al tocar el sello o el botón, el sello se rompe con una animación breve y se abre la solapa del sobre. La foto de la pareja aparece durante tres segundos y luego los detalles se despliegan en tarjetas de papel con una animación escalonada. La canción original del Canva se carga después del toque para que los navegadores móviles permitan reproducirla.

## Cambiar las fotografías

Cuando estén listas, agrega los archivos a esta carpeta:

- assets/foto-pareja.jpg — fotografía que aparece durante la apertura.
- assets/foto-portada.jpg — fotografía de portada para futuras variantes del diseño.

La foto de pareja se carga automáticamente si existe el primer archivo; mientras tanto se muestra una ilustración temporal. Para cambiar el formato, actualiza la ruta en el atributo data-photo de index.html.

## Contenido editable

Los nombres, la fecha, el lugar, la dirección, el itinerario, el código de vestimenta y el enlace de Maps están en index.html. El identificador del video de Ed Sheeran está en app.js y conserva el video enlazado en el Canva.

## Publicación

La página estática se publica en la carpeta invitacion-astrid-daniel del repositorio. No requiere instalación ni compilación.