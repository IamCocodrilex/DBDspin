# DBDspin v0.11.0 — Instalador de distribución

## Abrir
Extrae todo el ZIP portable en una carpeta y abre DBDspin.exe (Windows x64). Si no abre, usa DBDspin.bat o DBDspin.html.
No requiere instalar Node, Python ni un servidor. Los datos, las imágenes y Bootstrap 5.3.8 están incluidos localmente.

El EXE es un lanzador Win32 x64 con icono propio: abre Edge en modo aplicación si está disponible, o el navegador predeterminado. No es un contenedor nativo Tauri/WebView2 y no está firmado. El icono del EXE y el favicon son nuevos; el icono de la barra de tareas de la ventana puede depender del navegador.

## Cambios v0.11.0
- Proyecto de Inno Setup (6.3+ / 7) en installer/DBDspin.iss. Instalación por usuario, sin elevación, compatible con Windows 10/11 x64, asistente español/inglés, acceso directo al escritorio opcional y marcado por defecto, menú Inicio y desinstalador automático registrado en Windows.
- Compilar-Instalador.bat comprueba que todas las imágenes del catálogo estén presentes, localiza ISCC.exe y genera dist/DBDspin-v0.11.0-Setup-x64.exe. No descarga ni ejecuta instaladores automáticamente.
- Kit completo para compilación local, ZIP de código para GitHub y guía PUBLICAR-GITHUB.md. El ZIP de código excluye las imágenes del juego; comprueba permisos antes de redistribuir el kit o la release.
- El instalador NO se compiló en esta sesión: no hay Inno Setup ni Wine en el entorno Linux. Se debe compilar y probar en Windows; el lanzador original sigue siendo el Win32 x64 ya incluido.

## Cambios v0.10.3
- Se activa el botón «Donar en Ko-fi» en Configuración, que abre https://ko-fi.com/alejo39588 en una pestaña o ventana externa. No se procesa ningún pago dentro de la app.
- El README incluye el mismo enlace y .github/FUNDING.yml configura el nombre de usuario de Ko-fi para el botón Sponsor del futuro repositorio.
- Las donaciones son totalmente voluntarias; no desbloquean funciones ni cambian el uso de DBDspin.

## Cambios v0.10.2
- Se cancela el menú contextual del navegador mediante un único listener de captura en todo el documento, incluyendo bienvenida, Configuración, ruletas, resultados y resumen de build.
- Se conservan clic izquierdo, gesto de giro, selección y teclado. No se modifica el motor de sorteo, los recursos ni el lanzador.
- Los menús nativos que pertenezcan a la ventana del navegador o al sistema operativo están fuera de la interfaz HTML y no se bloquean.

## Cambios v0.10.1
- Configuración muestra el orden necesario para revelar la build completa, en español e inglés.
- Sección de donación voluntaria, con enlace externo HTTPS configurable en src/support.js. Mientras no se proporcione un enlace, muestra «Donaciones próximamente», sin botón activo ni pagos dentro de la app.
- El diálogo de Configuración permite desplazamiento vertical si la ventana es pequeña.
- README.md preparado para GitHub y plantilla de FUNDING.yml para configurar el botón Sponsor. Consulta las instrucciones junto al enlace de apoyo.

## Cambios v0.10.0
- Tras sortear personaje → perks → addons → ofrenda, se abre una única pantalla animada con el personaje en grande a la izquierda, las perks y los addons a la derecha y la ofrenda al final.
- En Superviviente, un accesorio sorteado antes de los addons aparece también en el resumen. Los addons se asocian con el contexto utilizado al sortearlos. Una incompatibilidad entre el personaje/accesorio no vacío sorteado y el contexto de los addons rompe la secuencia.
- Solo cuentan sorteos nuevos completados, no visitar pantallas guardadas. Cada rol mantiene su secuencia independiente; repetir perks/addons antes de avanzar reemplaza ese paso. Un giro fuera de orden invalida esa secuencia; sortear un personaje inicia otra. Se muestran las cantidades que realmente se sortearon (1–4 perks, 1–2 addons).
- El resumen respeta el idioma, los colores de rol, las rarezas y «Sin ítem». La entrada escalonada y un ping celebratorio se ejecutan una sola vez; se puede regresar a la ruleta o recuperar el resumen al volver a la sección de ofrendas mientras siga guardado.
- src/build.js contiene la lógica independiente del seguimiento de secuencias. No se cambia el catálogo.

## Cambios v0.9.1
- Probabilidades de «Sin ítem» por giro: Fácil 8,3% (1/12), Medio 16,7% (2/12), Difícil 50% (6/12), Hardcore 66,7% (8/12, redondeado a 67%).
- El selector de Configuración muestra la probabilidad y los sectores de cada dificultad en ambos idiomas.
- Con «Sin ítem» activado, todas las ruletas de equipamiento mantienen 12 sectores y la misma probabilidad. Si hay pocos candidatos, se repiten algunos iconos reales en la rueda de forma equilibrada; un elemento real obtenido sigue retirándose para los demás slots del mismo sorteo.
- Personajes excluidos, configuración migrada automáticamente, resto de sonidos y animaciones sin cambios.

## Cambios v0.9.0
- Se corrige el paso de volumen de la barra al motor: se convierte el porcentaje 0–100 a su rango 0–1. «Probar sonido» lee el valor actual del deslizador y aplica la ganancia exacta antes del primer sonido. El control de volumen queda después del compresor; al 0% no hay reproducción.
- Al activar «Sin ítem», se habilita un selector de dificultad: Fácil (1 sector vacío), Medio (2), Difícil (3), Hardcore (4). Se guarda al cambiarlo.
- En una ruleta de 12 sectores, las probabilidades de vacío son 1/12, 2/12, 3/12 y 4/12. En categorías con menos candidatos reales (como accesorios), se usan todos los disponibles más los sectores vacíos, por lo que el porcentaje puede variar.
- Los sectores vacíos se distribuyen al azar, todos del mismo tamaño que los reales. Pueden repetirse como resultados de distintos slots; los elementos reales no. Las ruletas de personajes siguen excluidas.
- Cambiar dificultad refresca las ruletas de equipamiento sin eliminar resultados guardados. Al desactivar «Sin ítem», se recuerda la dificultad para la próxima vez.

## Cambios v0.8.1
- Se excluyen las ruletas de personajes (Killer y Superviviente) del ajuste «Sin ítem». Siempre se obtiene un personaje real.
- El ajuste permanece disponible en perks, addons, accesorios y ofrendas. La descripción se actualiza en español e inglés.
- Activar o desactivar el ajuste no modifica la ruleta de personajes ni su sesión guardada.

## Cambios v0.8.0
- Configuración → Permitir «Sin ítem» (apagado por defecto, guardado localmente). Añade exactamente un sector vacío a cada ruleta disponible, incluidos Killer/Superviviente, perks, addons, accesorios y ofrendas.
- El sector gris aparece siempre cuando se activa; su probabilidad es la misma que la de cualquier sector visible (1/N, normalmente 1/12).
- Si sale «Sin ítem», ocupa el slot y se muestra con su icono original. Puede salir en más de un slot de una misma tirada; las perks y addons reales siguen sin repetirse.
- El resultado vacío nunca reemplaza la selección del Killer o accesorio usada para filtrar addons. No hay confeti si el personaje sorteado es vacío. Los resultados anteriores permanecen guardados al cambiar el ajuste.
- Textos en español e inglés. La base de datos y los recursos existentes no se modifican.

## Cambios v0.7.1
- Para tiradas de 2, 3 o 4 perks, cada tarjeta grande recibe un efecto de revelación progresivamente más fuerte y agudo, tanto en Killer como en Superviviente.
- Al terminar la animación de la última tarjeta, suena un ping original de cristal metálico de 1,8 segundos. Si las animaciones están apagadas, la secuencia sonora es más breve, con el mismo cierre.
- Una sola perk y las demás categorías conservan su sonido anterior. El volumen y el interruptor existentes siguen controlando todos los efectos. Cambiar de sección o cerrar la revelación cancela los sonidos pendientes.
- Ocho efectos originales sintetizados en memoria. No se añaden archivos de audio, dependencias ni recursos externos.

## Cambios v0.7.0
- Siete efectos originales sintetizados localmente: clic de menú, salida de giro, clic de trinquete al pasar una división, impacto al detenerse, revelación de Killer, revelación de Superviviente y brillo de confeti.
- La frecuencia de los clics sigue las divisiones que cruza el puntero; se limita a una tasa razonable a gran velocidad. Los clics se espacian conforme la rueda frena.
- Las tarjetas finales reciben una entrada sonora escalonada; los personajes reciben el sonido adicional de celebración. No se repite al abrir resultados ya guardados.
- Configuración: activar/desactivar efectos, volumen de 0 a 100%, botón Probar sonido. Valores guardados localmente; activados por defecto al 55%.
- Web Audio API: no hay música, grabaciones de DBD ni descargas en tiempo de ejecución. Los buffers se generan y mantienen en memoria. El audio se habilita tras la primera acción del usuario. Si el navegador bloquea o no ofrece audio, la ruleta sigue funcionando.
- Limitador de fuentes simultáneas, control de ganancia y cancelación de revelaciones al cambiar de sección. No hay sonidos de fondo, ni temporizadores de audio permanentes.
- Los efectos se encuentran en src/audio.js; no se modifica el ejecutable lanzador ni la base de datos.
- Pruebas de señales PCM finitas, amplitud, temporización, volumen, silenciamiento, limpieza y simulación de eventos de la UI. No se escucharon físicamente los sonidos en Windows en esta sesión.

## Cambios v0.6.1
- Los iconos de la rueda se desplazan con su sector pero no giran sobre sí mismos: conservan la orientación mediante una capa de imágenes independiente, con rotación inversa.
- No se redibujan imágenes o sectores cada fotograma. Al parar, las posiciones finales coinciden exactamente con el giro.
- Se conserva la inclinación 3D de la rueda completa, la frenada, el puntero y todos los cambios de v0.6.0.
- Prueba matemática de posiciones y rotación inversa, y prueba DOM simulada con más de 60 fotogramas por giro. No se verificó el renderizado en Windows.

## Cambios v0.6.0
- Tras la bienvenida, el área principal está vacía de ruleta y controles hasta elegir una categoría. Se muestra una indicación para seleccionar el menú lateral.
- Los encabezados Killer y Superviviente solo despliegan sus grupos; al elegir un personaje, perks, addons, accesorios u ofrendas, se activa la categoría y su color.
- La ruleta reproduce la entrada elíptica de Animista al seleccionarla por primera vez o volver a una vista de rueda guardada. Los resultados ya revelados se recuperan sin repetir la entrada ni el confeti.
- El punto de parada se sortea independientemente del ganador: entre -48,5 % y +48,5 % del ancho de su sector respecto al centro. Puede quedar muy cerca del borde, incluso justo después de pasar de un sector a otro, pero nunca encima de una división ambigua. La probabilidad de cada resultado se conserva.
- La flecha termina de amortiguar el movimiento al detenerse incluso al quedar cerca de un borde.
- Se conservan las demás funciones, imágenes y base de datos. El lanzador no necesitó cambios.

## Cambios v0.5.0
- Confeti de una sola vez al revelar un Killer o un Superviviente. Colores según rol; efecto acotado a 2,24 s y se cancela al salir de la sección. No se repite al volver a resultados ya sorteados. Respeta movimiento reducido y el interruptor de animaciones.
- Frenada estilo ruleta de feria: aproximadamente el último 30 % de tiempo recorre apenas 0,72 vueltas y la velocidad baja progresivamente hasta cero. Conserva la duración de giro seleccionada y el resultado del puntero.
- Flecha superior animada: se inclina al paso de los divisores, vibra suavemente a alta velocidad y vuelve a su posición al detenerse.
- Memoria de sección durante la sesión: cada combinación de rol/categoría conserva su resultado, segmentos, posición y vista final. Si pulsas Volver a la ruleta, se conserva esa vista al volver. Los addons se guardan además por Killer o accesorio compatible, para no mostrar resultados incompatibles.
- En Configuración figura DBDspin v0.5.0.
- Fondo más oscuro, con degradado hacia negro sin perder el color rojo o azul; el modal de configuración también se oscurece.
- El lanzador de Windows se conserva de v0.4.0; no hubo cambios de host.

## Cambios v0.4.0
- Inicio en ventana maximizada: el lanzador solicita --start-maximized y SW_SHOWMAXIMIZED a Edge y comprueba el título exacto de la ventana DBDspin para solicitar maximizarla si Edge restaura otra geometría. No es pantalla completa sin bordes. El modo HTML alternativo depende del navegador.
- Pantalla de bienvenida a tamaño de la ventana: 3 segundos la primera vez (nombre, breve información y «¡Disfrútala!»), 2 segundos las siguientes (solo nombre). El indicador se guarda en el almacenamiento local del navegador; cambiar de carpeta/perfil o borrar datos puede hacer que aparezca nuevamente la bienvenida inicial.
- Nuevo gesto: mantener el botón izquierdo del mouse sobre la rueda y arrastrar con rapidez hacia abajo. No se inicia con un clic accidental, arrastre lento o lateral. El botón Girar se conserva.
- Ruleta mucho más dinámica: 23, 25 o 29 vueltas completas según duración rápida, normal o lenta, más el tramo hasta el sector ganador. Inclinación y movimiento lateral 3D suaves mientras gira, vuelta a posición estable al detenerse. La rueda se compone mediante transformaciones CSS, evitando redibujar los PNG en cada fotograma.
- Se corrige el relieve excesivamente blanco: texto gris claro y cuatro capas de sombra progresivamente oscuras. El estilo final se conserva al cambiar de idioma sin repetir la animación.
- Menú lateral sin barra horizontal al pasar sobre Killer/Superviviente; conserva desplazamiento vertical si falta altura.
- El interruptor de animación y el ajuste de movimiento reducido siguen funcionando.
- Se mantiene exactamente la base de datos v0.5.0.

## Cambios v0.3.0
- Animista: slide-in-elliptic-top-fwd en la entrada de la ruleta (1,15 s; desde v0.6.0 se activa al seleccionar la categoría).
- Animista: bounce-top para cada tarjeta nueva debajo de la ruleta (0,9 s). Las tarjetas existentes conservan sus nodos: no repiten el rebote.
- Animista: text-pop-up-top para el nombre principal de las tarjetas grandes, con el relieve y la elevación original de 50 px. En espacios reducidos se usa la misma idea con 24 px.
- Revelación final reforzada: entrada 3D de la tarjeta, impacto del icono, barrido luminoso único, aparición del nombre con relieve y aparición de propietario/rareza. Las tarjetas se escalonan cada 290 ms.
- Una breve pausa permite ver el rebote del último resultado antes de mostrar las tarjetas grandes: 800 ms entre resultados, 950 ms antes de la revelación. Los tiempos del giro siguen siendo los de v0.2.0.
- No hay partículas, filtros animados permanentes ni bucles. El interruptor de animación y la preferencia del sistema de movimiento reducido se respetan.
- Se conservan los fondos, imágenes, reglas, idioma y diseño de las tarjetas.
- Las animaciones se mantienen separadas en src/animations.css. Las tres animaciones de Animista fueron aportadas por el usuario y conservan sus encabezados de licencia; se añade CSS propio para el efecto cinematográfico.
- Se conserva el icono de v0.2.0; en v0.4.0 se recompila el lanzador para maximizar la ventana.

## Cambios de v0.2.0 conservados
- Nombre DBDspin e icono original de una rueda roja y azul.
- Ruleta adaptativa mediante ResizeObserver: el diámetro aprovecha el ancho y alto reales del área de trabajo, sin el límite anterior de 550 px. Canvas con resolución ajustada al tamaño y DPR (límite de 1800 px para rendimiento).
- Cada giro dura aproximadamente cinco segundos más: rápida 5,9 s; normal 6,6 s; lenta 7,6 s. Acelera, mantiene velocidad y frena con una curva continua. Varias perks/addons se sortean secuencialmente.
- Acordeones laterales con altura y opacidad animadas, flecha que rota, transiciones de botones y fundido entre colores del rol.
- Nombres solamente en el idioma seleccionado. Las perks muestran el propietario real (300 asignadas) o que son perks generales (27). Los addons identifican el Killer o accesorio compatible.
- Al completar una tirada, la ruleta se oculta y aparecen tarjetas grandes de los resultados, una tras otra. Aplica también a personajes, accesorios, addons y ofrendas. Volver a la ruleta y Girar de nuevo.
- Preferencias y opción para deshabilitar animaciones; contempla la preferencia del sistema de movimiento reducido.
- Se conserva la base de datos v0.5.0 y todas las reglas de compatibilidad anteriores.

## Arquitectura
- DBDspin.html: interfaz responsive y componentes Bootstrap.
- src/ui.css: estilos, transiciones básicas y presentación.
- src/animations.css: animaciones de entrada, rebote y revelación.
- src/interaction.js: reconocimiento de gesto, inclinación, vueltas, frenada, puntero y duración de bienvenida.
- src/confetti.js: celebración finita de personajes, sin dependencias.
- src/audio.js: síntesis de efectos, mezcla, sincronización y volumen.
- src/ui.js: eventos, tamaños, renderizado y traducción.
- src/roulette.js: motor del sorteo y movimiento del giro.
- src/build.js: seguimiento de la secuencia de sorteos por rol y captura de resultados de build.
- src/catalog.js: acceso en memoria al catálogo.
- database/FogSpin.sqlite3: base maestra original, conservada sin cambios.
- data/runtime-data.js: snapshot local de los registros.
- branding/: icono PNG y multiresolución ICO.
- launcher/: código fuente C del lanzador y generación de recursos PE.
- tests/: pruebas de lógica y DOM simulada.

Referencia de la investigación de animaciones:
- Bootstrap 5.3 Collapse: https://getbootstrap.com/docs/5.3/components/collapse/
- Ejemplos de acordeones MDBootstrap: https://www.mdbootstrap.com/docs/standard/components/accordion/
- Animaciones MDBootstrap: https://www.mdbootstrap.com/docs/standard/content-styles/animations/
Se aplicaron patrones de expansión, fundido y entrada escalonada con CSS propio, sin descargar dependencias adicionales.

## Código fuente
El ZIP de fuentes incluye los archivos de aplicación, catálogos, base SQLite, Bootstrap, icono y pruebas. Para una copia completa, copia la carpeta assets/ del portable a la raíz del ZIP de fuentes extraído. Imágenes del catálogo idénticas a la versión anterior; el icono original de slot vacío está incluido también en las fuentes.
Para modificar la UI, basta editar archivos HTML/CSS/JS y abrir el HTML.
Para recompilar el lanzador en Windows, usar MinGW-w64 x64 con gcc y windres en PATH y ejecutar launcher/Compilar-Windows.bat.
En Linux: Python 3 y herramientas GNU GCC/binutils con emulación i386pep; python launcher/build_pe.py.

## Verificación
Node.js: 1476 entradas con imágenes, 51 compatibilidades, 500 tiradas de cuatro perks sin duplicados, comprobación de puntero, rarezas, curva de giro y los 300 propietarios asignados.
DOM simulada: cambios de tamaño, giro de 6,6 s (tiempo simulado), resultado de 1–4 perks, propietario, cambio de idioma, todos los tipos de ruleta, regreso y repetir. Verifica que la entrada ocurre una sola vez, que las tarjetas inferiores no se recrean, el escalonado y las pausas de revelación, y que cambiar el idioma no repite la animación.
Pruebas de interacción: duración de bienvenida inicial y posterior, gesto rápido vertical y rechazo de clic/lento/lateral, 25 vueltas en velocidad normal y puntero exacto, reducción de redibujado de canvas durante giro. Frenada continua, punta móvil y vuelta a posición neutra. Confeti finito, cancelación, restauración independiente de resultados por rol/categoría y contexto de addons. Verificación de 5.000 paradas variables y posiciones extremas en ambos bordes sin resultado ambiguo; selección inicial y restauración con/sin animación.
Inspección PE32+ x64: imports Win32, bandera de maximización, siete tamaños del icono dentro de la sección de recursos.
Pruebas de build: secuencia correcta e incorrecta, ambos roles, accesorio opcional, incompatibilidad de contexto, slots vacíos, traducción y recuperación de la pantalla. No se ha ejecutado el EXE en Windows ni renderizado la app en un navegador real en esta sesión (el binario Chromium no estaba disponible); comprueba visualmente maximización, texto, gesto y fluidez en tu PC.
