# Invitación web · Astrid & Daniel

Versión móvil inspirada en la invitación de Canva, con identidad de jardín en verde, caqui y marfil.

## Apertura

Tres toques al sello de cera. El primero lo cuartea un poco, el segundo más y el tercero lo rompe en trozos; la solapa se abre, la foto sale del sobre y se muestra con los nombres antes de entrar a la invitación. «Volver al sobre» reinicia la experiencia. El sello está en sello.js y assets/sello-cera.webp.

## Movimiento

movimiento.js y movimiento.css controlan sobre, pétalos, fotos en 3D, títulos, flores, cuenta regresiva y notas musicales. Si la persona pidió menos movimiento en su teléfono, todo aparece sin animarse.

## Música

La canción comienza al abrir el sobre. El botón de la esquina la silencia o la activa y permanece durante toda la invitación; si alguien la silencia, no vuelve a sonar sola. Para cambiar la canción se reemplaza este archivo y se sube el número de versión en app.js:

assets/musica-boda.mp3

## Fotografías

La foto de pareja de la apertura y la sección permanente «Nuestra fotografía» se sustituyen al agregar:

assets/foto-pareja.jpg

## Detalles visuales

Una guirnalda botánica de olivo y flores claras aporta textura al sobre y al marco ornamental del jardín. Este marco se podrá sustituir más adelante por una foto real de Jardín Los Tabachines.

## Vestimenta

Las sugerencias se dividen entre mujeres y hombres y enlazan al tablero de Pinterest. Para mujeres, se destacan verde salvia, oliva, caqui, beige, azul claro, lavanda y rosa suave; no se permiten blanco, rojo ni mezclilla. Se recomienda evitar negro, con menos restricción. Para hombres, cualquier color está permitido.

## Contenido

Nombres, fecha, lugar, itinerario, vestimenta y Maps están en index.html. Las descripciones del itinerario se abren al tocar cada momento. Animaciones, audio y cuenta regresiva están en app.js y style.css.