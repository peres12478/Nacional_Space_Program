# NSP 8.6 — National Space Program



## Novedades 8.6: búsqueda astronómica, audio y pausa

- Wikipedia: se elimina la restricción `deepcat` de la consulta, que podía descartar artículos válidos. Se recuperan resultados con metadatos, extractos y categorías y se filtra por temática a posteriori. No se incluyen artículos locales de relleno. La clasificación temática es heurística: puede requerir ajustes con consultas reales.
- NASA Exoplanet Archive: nueva consulta TAP mediante Fetch para exoplanetas y sus nombres. Sus resultados incluyen enlaces a las fichas científicas. Wikipedia y NASA se consultan en paralelo cuando procede; si una fuente falla, se muestran los resultados disponibles de la otra, indicando el fallo. Documentación: https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html y https://www.mediawiki.org/wiki/Extension:TextExtracts .
- Login, portal y enciclopedia: ambiente espacial original sintetizado mediante Web Audio, de volumen bajo, sin botón de silencio. `src/app/ambient-audio.js` inicia el audio con una interacción autorizada por el navegador y lo libera al salir de la sección. El ambiente no se mezcla con el audio del juego.
- Pausas: `src/game/pointer-lock.js` coordina la captura del ratón; Continuar no reanuda la simulación hasta recibir confirmación del navegador. Si la captura falla, permanece el menú de pausa con un mensaje para reintentar, no una pantalla de error de misión. La pérdida de captura durante el juego abre la pausa. Si una transición automática no puede recuperar el puntero por las políticas del navegador, espera a que el usuario pulse Continuar. Los controles táctiles no necesitan Pointer Lock. NODO y la misión final conservan sus reglas sin pausa.
- El Faro: victoria centrada horizontal y verticalmente, con el mensaje «Volviendo al mundo principal…» debajo del título. Se conserva la transición y el guardado. Los módulos NODO e Infiltración permanecen idénticos a 8.5, comprobados mediante SHA-256.
- Verificación: `npm test` (31 pruebas unitarias aprobadas); `npm run test:browser` (64 comprobaciones de integración, 0 errores JavaScript). Se ejercitó la captura real de ratón en Chromium, dos ciclos de pausa por escenario, rechazo de captura simulado, reintento y transición de victoria provocada por el arnés de pruebas. Se conserva el puente para rutas/almacenamiento del navegador, con Node y SQLite reales. Las consultas astronómicas utilizaron respuestas de prueba; el entorno no pudo resolver DNS de Wikipedia. No se compiló Angular ni se verificó el volumen por altavoces físicos o una partida completa. Véase `PRUEBAS_8_6.txt`.
- Antes de actualizar, detén el servidor anterior y conserva/copia la carpeta `data/` completa en el proyecto nuevo. Ejecuta `INICIAR_NSP.bat` o, para Angular, `INICIAR_ANGULAR.bat`.

## Novedades 8.5: rutas, sesion y enciclopedia

- `INICIAR_NSP.bat`: servidor y version directa con History API. `INICIAR_ANGULAR.bat`: instala dependencias, compila Angular y usa Angular Router con componentes y carga diferida del motor. No es necesario ejecutar los dos servidores.
- Rutas publicas `/login`, `/registro`; privadas `/inicio`, `/wikipedia`, `/wikipedia/articulo/:id`, `/wikipedia/imagen-del-dia`, `/wikipedia/asteroides`, `/wikipedia/agujeros-negros`, `/juego`, `/juego/faro`, `/juego/nodo`, `/juego/infiltracion`. `/panel` y `/enciclopedia` se redirigen a las nuevas rutas. La progresion del juego restringe las misiones disponibles.
- La sesion se valida en el servidor y se conserva durante 30 dias en SQLite mediante tokens con hash. La sesion anterior a esta actualizacion puede requerir iniciar sesion una vez. Visitar `/login` muestra el formulario y permite continuar una sesion vigente. Cerrar sesion invalida el token. Un nuevo login revoca el token anterior de la misma cuenta.
- Antes de actualizar, detiene el servidor anterior y conserva/copia la carpeta `data/` completa a la raiz del proyecto nuevo. No se incluye ninguna base de datos de pruebas.
- Enciclopedia: resultados breves y enlazados, filtro astronomico por categorias y contenido (puede haber falsos positivos/negativos), articulos con URL propia, temas automatico/claro/oscuro persistentes, imagen APOD primero y explicacion expandible. HEASARC admite CSV y VOTable XML TABLEDATA. Se conservan las consultas Fetch a las fuentes reales.
- Favicon de cohete en `src/favicon.svg`; portal ajustado a la ventana, sin desbordamiento. La lectura de articulos largos conserva desplazamiento vertical.
- Verificacion: 24 pruebas unitarias (`npm test`) y 44 comprobaciones de integracion (`npm run test:browser`, requiere Python, Playwright y Chromium; el script de prueba usa `/usr/bin/chromium` y rutas temporales de Linux). La integracion uso un servidor Node y SQLite reales, un puente de navegador con History API/almacenamiento simulados y respuestas astronomicas de prueba. No se verificaron APIs externas en directo ni compilacion Angular por las restricciones de red. No se repitieron las suites completas de versiones anteriores ni una partida manual completa. Vease `PRUEBAS_8_5.txt`.

## Novedades 8.4: autenticacion y rutas de Angular

- `src/app/guards/auth.guard.ts`: `authGuard` protege `/panel` y `guestGuard` redirige una sesion autenticada desde `/login`.
- `src/app/auth.service.ts`: servicio Angular con Signals para el estado de la sesion; utiliza `src/login/auth-session.js` para autenticar, registrar, verificar y cerrar la sesion con Fetch. La demo directa comparte esta misma logica, sin depender del router Angular.
- `src/app/app.routes.ts` y `src/app/app.config.ts`: rutas y configuracion de Angular; `app.component.html` contiene el `router-outlet`. El panel contiene el portal, enciclopedia y juego con su navegacion interna existente.
- El servidor valida todos los tokens de las APIs. El guard protege la navegacion del cliente, pero no sustituye la autorizacion del servidor. La base SQLite y el esquema de partidas se mantienen intactos.
- Pruebas: `npm test` (20 aprobadas), `npm run test:browser` (81 aprobadas; navegador con puente hacia el servidor real y respuestas astronomicas simuladas). Se agrego `src/app/guards/auth.guard.spec.ts` para `npm run test:angular`; su ejecucion y la compilacion requieren instalar dependencias Angular. En este entorno npm no pudo resolver el registro ni tenia paquetes Angular en cache.
- Para utilizar las rutas Angular reales: `INICIAR_ANGULAR.bat` (o `npm install` y `npm run start:angular`). `INICIAR_NSP.bat` sigue siendo la version directa compatible, sin instalacion Angular. Conserva tu carpeta `data/`.

## Novedades 8.3: menú de El Faro y enciclopedia

- Entrada propia, centrada: **El Faro**, Jugar, Controles y Volver al inicio.
- Escape despliega los controles antes de jugar; durante la misión conserva la pausa anterior.
- Volver al inicio regresa al portal y guarda la misión pendiente.
- Componente independiente en `src/app/faro-menu/` (HTML, CSS y JS), compartido por la demo y Angular. Pruebas en `tests/spec/faro-menu.spec.ts` y `tests/test_integration.py`.
- No se cambian los niveles, el haz, los sonidos, NODO ni la misión final. Conserva la carpeta `data` al actualizar.
- Enciclopedia: columna única de lectura, textos y fichas alineados a la izquierda, imágenes debajo del texto, separación vertical de resultados y adaptación a móviles. Wikipedia solicita miniaturas disponibles mediante PageImages y enlaza sus fichas originales de créditos. APOD muestra primero la explicación y luego la imagen; las fichas de datos de NASA JPL y HEASARC se ordenan verticalmente. Se conserva la consulta mediante Fetch.
- Verificación de 8.3: 14 pruebas unitarias y 81 comprobaciones de integración aprobadas. Las respuestas astronómicas y las imágenes se simularon para verificar la interfaz; no se comprobó la conexión externa en directo ni se compiló Angular en este entorno. Resultados en `PRUEBAS_8_3.txt`.

## Ejecutar y conservar tu partida

- Node.js 22.13 o posterior. Ejecuta `INICIAR_NSP.bat` y abre http://localhost:4200/.
- Detén el servidor anterior y copia la carpeta `data/` completa de la versión anterior (8.x) a la nueva carpeta antes de arrancar. Conserva cuentas y partidas. No se incluye una base de datos de pruebas.
- En Windows, para desarrollar con Angular: `INICIAR_ANGULAR.bat`, o `npm install` y `npm run start:angular`.
- Login por nombre de usuario o correo. Se conserva la cuenta de demostración original. No se recomienda su contraseña para un despliegue público.

## Navegación y final

1. Login/registro → selección entre National Space Program (enciclopedia) y Jugar.
2. El juego muestra National Space Program, Jugar, Controles y Volver al inicio, centrados. El botón Jugar recupera la partida si existe. Escape muestra u oculta los controles en este menú.
3. Escape durante el mundo principal o El Faro → Pausa, Continuar, Volver al inicio y Controles. NODO y el escape final siguen sin pausa. El Faro conserva el punto de entrada a la misión, no cada acertijo intermedio. La llave de la última misión mantiene su checkpoint.
4. FIN se muestra durante cinco segundos de la secuencia final; después aparecen dos botones centrados. Volver al inicio regresa al portal conservando la historia terminada. Volver a jugar reinicia solamente el progreso de la cuenta activa, mediante una operación explícita y transaccional en SQLite, y empieza en la etapa 0. No elimina la cuenta.

## Enciclopedia y APIs en tiempo real

Cada pestaña realiza Fetch autenticado al backend. `astronomy.cjs` consulta a la fuente externa por Internet, normaliza los resultados y devuelve JSON; no se guarda contenido científico en SQLite ni se envían contraseñas o tokens de la cuenta a los proveedores. Los enlaces originales se conservan. Las respuestas exitosas se mantienen hasta cinco minutos en memoria para reducir peticiones duplicadas; el contenido no está incorporado al proyecto. Si falla una fuente, se informa y las otras se pueden consultar por separado.

| Sección | Ruta del backend | Fuente externa |
|---|---|---|
| Artículos y fórmulas | `/api/astronomy/search?q=...` | https://es.wikipedia.org/w/api.php |
| Imagen del día | `/api/astronomy/apod` | https://science.nasa.gov/wp-json/wp/v2/apod-basic/ |
| Asteroides cercanos, siete días | `/api/astronomy/asteroids` | https://api.nasa.gov/neo/rest/v1/feed |
| Agujeros negros y alta energía | `/api/astronomy/black-holes` | https://heasarc.gsfc.nasa.gov/xamin/vo/tap/sync |

APOD usa la nueva API de NASA anunciada en septiembre de 2026, en lugar de la API heredada. NeoWs utiliza `DEMO_KEY` por defecto (30 consultas por hora/IP, 50 por día/IP según NASA). Para mayor capacidad, obtén una clave en https://api.nasa.gov/ y configúrala en el servidor, no en el frontend. Ejemplo en PowerShell, desde el directorio del proyecto:

```powershell
$env:NASA_API_KEY = "TU_CLAVE"
node server.cjs
```

HEASARC consulta el catálogo histórico XRBCAT de binarias de rayos X (actualizado en 1998), seleccionando los códigos que indican clasificación de agujero negro. Es una selección histórica, no una lista actual y exhaustiva de agujeros negros confirmados. APOD y los catálogos pueden incluir contenido en inglés. Wikipedia proporciona búsquedas en español con enlaces a los artículos y sus fórmulas originales; no hay motor propio de cálculo ni traducción automática.

Documentación: https://api.nasa.gov/ ; https://www.mediawiki.org/wiki/API:Search ; https://heasarc.gsfc.nasa.gov/docs/archive/vo/instructions.html ; https://heasarc.gsfc.nasa.gov/W3Browse/all/xrbcat.html ; https://heasarc.gsfc.nasa.gov/W3Browse/catalog/class.html

## Organización y pruebas

- `src/app/portal/`, `encyclopedia/`, `pause-menu/` y `ending-menu/`: componentes Angular, HTML, CSS, controladores separados y pruebas `*.spec.ts`.
- `src/app/story-menu/`: HTML/CSS separados; su lógica continúa en el motor existente. Los tres minijuegos heredados conservan su arquitectura.
- `npm run build:demo`: regenera el HTML autónomo desde el código fuente. El modo recomendado para usar el login, guardado y APIs es el servidor Node.
- `npm test`: pruebas TypeScript de backend con Node y SQLite.
- `npm run test:angular`: pruebas de componentes con Jasmine/Karma; necesita dependencias y Chrome.
- `npm run test:browser`: Python, Playwright y Chromium; crea una base de datos temporal y comprueba el navegador mediante un puente hacia el backend real.

Resultado: 10 pruebas unitarias y 63 comprobaciones de integración pasaron, sin excepciones de JavaScript. Las cuatro conexiones externas se intentaron desde Node, pero no pudieron completarse por las restricciones de red del entorno; se verificaron los adaptadores con respuestas simuladas y el tratamiento de fallos. No se ejecutó la compilación ni la suite de Angular (dependencias no instaladas), ni una partida manual completa. Las pantallas de FIN y los checkpoints se probaron preparando estados concretos en la base de prueba.

---

## Historial de versiones anteriores


# NSP — Centro espacial 8.0

## Iniciar el juego (Windows)
1. Descomprime el ZIP. Usa Node.js 22 LTS, versión 22.13 o superior (SQLite integrado). Para compilar Angular 19, se recomienda Node 22 LTS.
2. Ejecuta `INICIAR_NSP.bat` o `node server.cjs` desde esta carpeta. No necesitas instalar dependencias para este modo.
3. Abre http://localhost:4200/ en Chrome o Edge. El login de Event Horizon es la primera pantalla.
4. Inicia sesión o selecciona Crear cuenta. Después entra a NSP con INICIAR HISTORIA o CONTINUAR HISTORIA.

## Login y registro
- Cuenta original: usuario **Perezi**, contraseña **123**, correo **Perezi@gmail.com**. Se aceptan las variantes peres, perez y Perezi, sin distinguir mayúsculas; todas pertenecen a la misma cuenta.
- Registro: nombre de usuario, contraseña y correo electrónico, nada más. Los usuarios nuevos deben usar contraseñas de 6 a 80 caracteres. No se verifica el correo ni se envían mensajes. Los nombres y correos no se pueden duplicar.
- Se conserva la estética del login original y su agujero negro interactivo. No se incluye el juego de construcción de cohetes de Event Horizon.
- Cerrar sesión desde el menú de historia. Puedes recargar para volver a ese menú. Al reiniciar el servidor tendrás que autenticarte otra vez, pero la partida permanecerá guardada.

## Guardado persistente
El backend usa SQLite integrado en Node (`database.cjs`). La base `data/nsp.sqlite` se crea automáticamente al primer arranque. Los usuarios y partidas se conservan al cerrar el navegador, al reiniciar el servidor y al volver a iniciar sesión desde otro navegador que acceda al mismo servidor. No se guarda la contraseña en texto plano; se usa scrypt con sal individual. El token de acceso permanece temporalmente en el navegador y se invalida al reiniciar el servidor.

- El progreso pertenece a la cuenta autenticada, no a una pestaña ni al identificador del proceso.
- Se guarda el avance de historia, posición, vehículos, credencial de NODO, entrada a cada misión y checkpoints. Dentro de una misión sin completar se vuelve al inicio de esa misión, excepto el checkpoint de la llave en Infiltración. No se conserva cada movimiento o cada acertijo intermedio.
- El motor guarda en los cambios de misión y aproximadamente cada dos segundos en el escenario principal. Si hay desconexión, la interfaz avisa y reintenta mientras sigue válida la sesión. Solo se garantiza recuperar la última partida confirmada por el servidor: espera a ver «Partida guardada» antes de cerrarlo. Los cambios no confirmados pueden perderse si se apaga el servidor o se cierra la pestaña.
- Una revisión numérica evita que otra pestaña sobrescriba una partida más reciente. Si aparece un conflicto, recarga para recuperar el último guardado. Iniciar sesión de nuevo en la misma cuenta invalida el token previo.
- **Copia de seguridad:** detén el servidor y copia la carpeta `data/` completa a un lugar seguro. Al instalar otra versión compatible, conserva o copia esa carpeta antes de iniciar el servidor. Si borras la carpeta de datos, borras los usuarios y las partidas. Las partidas temporales de versiones 7.x no se migran automáticamente, porque no estaban vinculadas a cuentas persistentes.

## Checkpoint de la última misión
Al recoger la llave se guarda un checkpoint, antes del apagón. Después de perder contra la sombra, REINTENTAR DESDE CHECKPOINT restaura la llave, el piso de recogida, la compuerta abierta y los elevadores desbloqueados. Reinicia la fase de apagón y persecución; no repite los acertijos previos. El mismo checkpoint se restaura al recargar o reiniciar el servidor, si se confirmó el guardado. Antes de obtener la llave, perder todavía reinicia la misión desde el inicio.

## Alcance y seguridad
Es un servidor local de desarrollo, no una implementación de producción en Internet. Por defecto escucha solo en localhost. La cuenta de demostración conserva su contraseña débil solicitada; no publicar el servidor con esas credenciales. No hay recuperación ni verificación por correo. No se han incorporado servicios externos ni cuentas de terceros. Los datos de prueba no están incluidos en el ZIP.

`DEMO_SIN_INSTALAR.html` debe servirse con `server.cjs`: abrirlo como archivo no permite autenticarse. Angular se mantiene como código fuente: `npm install` y `npm run start:angular` (o `INICIAR_ANGULAR.bat`) compilan y sirven el mismo login, API y base de datos. La compilación Angular no se ejecutó en este entorno. Los archivos de pruebas anteriores son históricos: sus instrucciones sobre guardado temporal ya no aplican a 8.0.

Ver `PRUEBAS_8_0.txt` para las comprobaciones y limitaciones de esta versión.

## Historial de versiones (referencia)
## Versión 7.8 — Proyección de la luz de El Faro
- Corrección de raíz: la caja física de la torre se usaba también como oclusor de su propia linterna. Interceptaba los rayos descendentes antes de llegar al suelo, especialmente hacia el círculo y el cuadrado. Se mantiene su colisión y su oclusión visual, pero se excluye únicamente de las sombras de la fuente luminosa.
- El haz rotatorio conserva su ancho horizontal y límite inferior. Su límite superior se recorta hacia la isla, para que la niebla iluminada no domine por encima del terreno ni apunte al horizonte. La iluminación directa y la proyección de suelo comparten las mismas pruebas de costa y sombra.
- Refuerzo de la huella del haz en el suelo en Canvas y WebGL. Las paredes, refugios y demás obstáculos conservan sus sombras. La franja iluminada desaparece durante los apagones y al entrar a las siguientes fases.
- No se amplió el mapa ni el ancho de barrido, ni se modificaron los tiempos de exposición o las reglas de agacharse. La sombra propia errónea de la torre ya no protege zonas que debían recibir luz.
- Se conservan las mejoras de 7.7: guía de ARRAY, audio reducido, botones centrados, guardado temporal y reinicios. NODO, Infiltración y el motor del centro espacial son idénticos a 7.7.
- Ver `PRUEBAS_7_8.txt` para los resultados de las comprobaciones y limitaciones.

## Versión 7.7 — Audio equilibrado, guía de ARRAY y reinicios
- Al entrar en el backend, el panel de red completado se sustituye por el registro permanente de ARRAY. Las cuatro posiciones muestran `?` hasta que se lee su documento correspondiente. Las cifras se generan en cada intento y no se revelan anticipadamente.
- La investigación aporta las posiciones 1 y 2 (`mision.txt`), operaciones la posición 3 (`lanzamiento.txt`), y seguridad la posición 4 (`compuerta.enc`, tras descifrar y leer con `cat`). El protocolo confirma el orden. No hay que descifrar el mismo archivo dos veces.
- ARRAY recomienda un comando exacto según las pistas pendientes, incluso si se exploran los archivos fuera de orden. PREPARAR COMANDO copia la instrucción a la terminal sin ejecutarla. El botón REPETIR y el comando radio recuperan las instrucciones correctas aun después de una interferencia. El registro no se borra al limpiar la consola.
- Si se intenta verificar demasiado pronto, se explica la acción pendiente. Tras reunir las cifras y leer el protocolo, usa `verify` seguido de las cuatro cifras, sin separadores, incluyendo los ceros iniciales; después `exit`.
- Se mantienen los acertijos, la duración de 180 segundos, el terror, el guardado por sesión y los reinicios de 7.6.
- GAME OVER: los tres minijuegos y el escenario principal presentan su botón de reintentar centrado debajo del título, con colores del entorno y espacio táctil suficiente.
- Faro: se eliminaron las respiraciones artificiales repetitivas, los pasos fantasma aleatorios, las campanas de rotación y la estática continua de la radio. Se redujeron los golpes de puertas, los sonidos de cajones, los efectos de persecución y el volumen del susto. Los latidos siguen en un canal independiente; durante el silencio se refuerzan y el ambiente se atenúa.
- NODO e Infiltración: menos capas ambientales y efectos de sonido; se conservan los avisos necesarios y los latidos. En el escenario principal se redujeron la música, el zumbido ambiental y las alarmas repetitivas.
- Optimización: el registro de ARRAY solo reconstruye los elementos de su interfaz si cambian las pistas o el siguiente paso. Menos efectos simultáneos también reducen la carga de audio.
- Ver `PRUEBAS_7_7.txt` para comprobaciones y limitaciones de esta versión.

## Versión 7.6 — Reinicios, continuidad y revisión de la tercera misión
- NODO: GAME OVER dispone de un botón visible REINICIAR MISIÓN; también admite pulsar el título o Enter. El centro abre un documento nuevo de NODO, sin reiniciar la historia. El tiempo, inventario, acertijos, efectos, entradas y credencial de esa tentativa se regeneran.
- Infiltración: los estados de derrota normales y el de la secuencia final comparten un único procedimiento de reinicio. La credencial obtenida en NODO permanece, incluso si falla la lectura de almacenamiento del módulo. Se evita que un diálogo pendiente de la partida anterior interfiera en la siguiente. Tras victoria, la transición automática no puede cancelarse mediante VOLVER A JUGAR.
- Faro: botón visible para reintentar y retorno a la historia tras la victoria, sin posibilidad de reiniciar durante esa transición.
- Guardado local por sesión del servidor, sin cuentas, servicios externos ni base de datos. El modo servidor solo escucha en loopback por defecto; `npm run start:lan` es opcional.
- Se conservan las mejoras visuales, de sonido y de rendimiento de 7.5.

### Verificación
Ver `PRUEBAS_7_6.txt` para los resultados y los límites de las pruebas.

## Controles
WASD, ratón/flechas para mirar, Shift correr, C agacharse, Espacio saltar, E interactuar. Vehículos: W/S acelerar/retroceder, A/D girar, Espacio frenar, E bajar. También controles táctiles.

## Versión 7.5 — Geometría revisada, cartel fijo, controles seguros y luz del Faro
- El texto NATIONAL SPACE PROGRAM del arco es una única malla vectorial estática integrada en la fachada. Se proyecta con la perspectiva del mundo, se oculta detrás de obstáculos y no gira con la cámara. No se rasteriza texto en cada fotograma.
- Ctrl deja de ser una tecla de agacharse en el escenario principal y en El Faro. En el escenario se mantiene C pulsada; en El Faro, C alterna agachado/de pie. En Infiltración 2D se admite C además de S y flecha abajo. NODO conserva sus controles de terminal.
- Los controles de movimiento ignoran combinaciones con Ctrl o Meta. Ctrl+W es un atajo del navegador y no se garantiza bloquearlo: debe usarse C para agacharse sin cerrar la pestaña.
- El Faro: el haz volumétrico queda recortado al contorno real de la isla (56 × 98 m), con caída de intensidad cerca de la costa y una apertura vertical dirigida al suelo. La iluminación del mar queda excluida. WebGL, Canvas y la detección usan la misma geometría del haz; se mantienen la rotación, las cuatro estaciones, los apagones y las sombras de los refugios.
- Se reubicaron ambos camiones, un contenedor que atravesaba el centro de operaciones, equipos de mantenimiento, depósitos, estanterías, palés, postes y tendidos que invadían fachadas. Los elementos de carga se colocan como grupos completos y se comprueba su huella contra paredes, otros obstáculos, accesos y los bordes del terreno una sola vez al construir el mundo. Las colisiones se trasladan con ellos.
- El coche conducible comprueba su huella rectangular orientada en cada desplazamiento y giro. Al bajar se busca un punto libre. Los vehículos conservan su ruta y las ubicaciones de inicio y estacionamiento.
- Se incluyen íntegramente las correcciones de geometría, audio e integración de la versión 7.4.

### Comprobaciones de 7.5
- Auditoría geométrica de 4.138 objetos estáticos: no se detectaron intersecciones significativas de los objetos independientes auditados con las paredes principales; se conservaron los elementos decorativos intencionalmente unidos a las fachadas.
- Capturas del camión junto a la sala de control y el cartel completo, fijo entre las columnas del arco. Pruebas de movimiento agachado con C, rechazo de una posición de coche que atravesaba la pared y aceptación de las posiciones de inicio y estacionamiento.
- En Canvas se comprobó que las cuatro estaciones reciben el haz al apuntar hacia ellas y que su contribución es cero en las muestras del mar fuera de la isla; se probó también el silencio dramático con pulso independiente.
- Se comprobó la apertura de los tres minijuegos y la transferencia de credencial entre módulos mediante señales de victoria de prueba; sin errores JavaScript observados. No se jugaron todas las misiones de principio a fin. El entorno utilizó Canvas 3D incluso al solicitar WebGL; no se validó el render en GPU física ni se compiló Angular. El volumen percibido depende de los altavoces. No se garantiza un FPS específico.

## Versión 7.4 — Revisión visual y mezcla de audio
- Se reservó el espacio de los accesos del faro y las oficinas antes de generar ventanas y molduras. Los marcos ya no se superponen a las ventanas. Se conservan las entradas y la ruta de la historia.
- El Faro: eliminado un mueble duplicado. Los dos muebles interactivos tienen cuerpos separados, divisiones, huecos y cajones deslizantes; las colisiones se mantienen en sus huellas completas. Se corrigió la geometría de la puerta de salida y sus rodapiés.
- El Faro: el renderizador Canvas ahora utiliza profundidad por píxel para superficies opacas; las transparencias también respetan la profundidad. La resolución interna se limita de forma adaptativa para reducir el trabajo en CPU. Se mantiene WebGL cuando está disponible.
- Audio: pulso cardíaco doble sintetizado, con armónicos audibles en altavoces pequeños. En El Faro el corazón tiene un canal independiente del ambiente y los efectos: durante el silencio narrativo los efectos bajan, los latidos suben y se aceleran. La estática, respiración y ruido ambiental se redujeron para mejorar el equilibrio. Los cambios de fase y reinicios restauran la mezcla.
- NODO: música ambiental más baja, latido durante la cuenta atrás y latido reforzado durante el silencio. El reinicio del juego integrado solicita al centro que recargue el módulo, en lugar de recargar un documento vacío.
- Infiltración: pulso reforzado desde el apagón y durante la huida; fondo sonoro más suave. NODO es una interfaz de terminal y la tercera misión es 2D: se conserva el estilo de cada una.
- La opción explícita de silenciar sonido sigue siendo un silencio total, distinta del silencio dramático de la historia.
- Las versiones autónoma y Angular contienen los mismos módulos revisados; `MODULES_SHA256.json` registra las huellas originales y las nuevas.

### Comprobaciones de 7.4
- Revisión de sintaxis JavaScript y carga integrada de los tres módulos; transferencia de la credencial de NODO y llegada a la cuarta etapa con señales de victoria simuladas para las pruebas.
- Inspección visual de la fachada, los cajones abiertos y cerrados en el Faro, utilizando el renderizador Canvas.
- Prueba de ejecución del evento de silencio del Faro: se detectaron varias reproducciones del latido, con ganancia de efectos reducida a 0.045 y pulso reforzado a 0.38. Estos valores son ganancias relativas, no decibelios.
- El entorno de prueba no permite abrir archivos mediante file:// ni garantiza acceso a una GPU física. Se probó el mismo HTML en Chromium mediante contenido cargado directamente. No se jugaron todos los acertijos completos ni se comprobó el volumen percibido en los altavoces del usuario. Angular no se compiló en este entorno.

## Historial: versión 7.3
- Un único botón **INICIAR HISTORIA**. El modo de simulación de recorridos ya no forma parte de la interfaz.
- Nueva presentación de las tres misiones y de los controles.
- Carga de los tres minijuegos en documentos independientes, con indicador de carga, reintento y retorno al mapa si falla. El Faro dispone de un reintento sin WebGL.
- Se exige la señal original de victoria para avanzar; NODO transfiere la credencial de la partida al tercer minijuego.
- Mundo 3D principal: fachadas claras y opacas, paneles y molduras, baldosas de piso, marcos de acceso y luces de techo. El mapa, la narrativa y los límites de colisión originales se conservan.
- Render WebGL con prueba de profundidad y render alternativo Canvas con búfer de profundidad por píxel, para impedir que las superficies alejadas aparezcan sobre las cercanas. Los destellos de lámparas se comprueban frente a obstáculos.
- Optimización del motor: descarte de objetos fuera de cámara, geometría estática en buffers, reducción de superficies ocultas en WebGL, reutilización de texturas de luz y resolución adaptativa. El menú estático no se redibuja continuamente y el mundo principal no se renderiza durante las misiones.
- Se conservan los tres minijuegos originales y los videos del epílogo. Los hashes están en `MODULES_SHA256.json`.

## Limitaciones
El rendimiento depende del equipo y navegador. El modo Canvas reduce la resolución interna para limitar el coste del render. El código del mundo principal se sincronizó con la demo autónoma; Angular requiere las dependencias de npm.

## Historial (versiones anteriores; las referencias al modo de recorridos ya no aplican)
## Cambios de V3
Noche más profunda, niebla localizada, iluminación direccional del vehículo y música original de suspenso sintetizada en Web Audio. El foco de oficinas detecta también al jugador agachado y al automóvil dentro de su zona de juego. Al detectarlo: alarma, bloqueo de movimiento, aviso y Game Over; se puede reintentar desde el estacionamiento sin perder la progresión. Los tres minijuegos embebidos permanecen sin cambios.
Render: agrupación espacial de mallas estáticas, descarte de grupos y objetos fuera del campo visible, eliminación de caras inferiores del suelo, luces precalculadas, mapa a frecuencia reducida, resolución adaptativa, simulación con pasos pequeños independientes del render. No se garantiza un FPS concreto en todos los equipos.

## Cambios de V4
Focos físicos en la plataforma: iluminación ascendente precalculada sobre el fuselaje, sin subir el brillo general. Lámpara suspendida sobre la computadora y mar ligeramente más legible. La carretera conserva su oscuridad. Los tres módulos originales están integrados como documentos independientes y sus hashes están en MODULES_SHA256.json. Los accesos son secuenciales: puerta del faro, computadora, puerta de oficinas. El código de NODO de la partida actual se entrega al tercer módulo incluso tras reintentar, sin editar su HTML original. El centro espera las victorias originales; en modo de recorrido se simulan únicamente para probar el mapa. Tras regresar al cohete, la secuencia de lanzamiento aún está pendiente.

## V5 — Cinemática del lanzamiento
Después de volver al cohete con la llave, pulsa E (MANEJAR COHETE). La cámara externa muestra el despegue del mismo modelo 3D de la base. Siguen las sombras con su líder, el ascenso, la Tierra, el diálogo del protagonista y la aparición y absorción por un agujero negro estilizado. La cinemática de 42 segundos usa escenas renderizadas en el juego, diálogos subtitulados y sonido sintetizado original. No hay controles durante la escena, ni mensaje de misión cumplida: termina en negro para continuar en una próxima versión. Los tres minijuegos permanecen byte por byte iguales. Las pruebas de recorridos pueden simular sus victorias para probar el acceso; en historia se exigen las tres victorias.

## 6.0 — Teseracto / epílogo
Después de que el agujero negro absorbe el cohete, la historia entra automáticamente en una galería de estanterías tridimensionales con perspectivas múltiples. WASD o controles táctiles para explorar; ratón/arrastre para mirar. Acércate y mira cada pantalla: el recuerdo se reproduce automáticamente en silencio; E activa/desactiva su audio. Se pausa cuando te alejas. Las tres grabaciones son las partidas completas finales, transcodificadas a 640 px y 24 FPS para las pantallas, sin recortes. E frente a FINALIZAR produce negro y FIN. Las tres misiones siguen intactas. Los videos están en src/assets/memories y se incluyen como datos embebidos en la demo HTML autónoma.

## 7.0 — Teseracto optimizado
Se eliminó toda la zona de créditos y se restauraron las estanterías. Renderizado con grupos espaciales, descarte conservador del campo visual, subdivisión de texturas según tamaño y perspectiva, caché de geometría proyectada y capas estáticas cuando la cámara no se mueve, y resolución adaptativa. El video activo se dibuja en vivo entre capas para respetar el orden de profundidad. Nueva música original ambiental sintetizada "Archivo de luz": acordes lentos, melodía de campanas y reverberación; baja de volumen al escuchar los recuerdos y se desvanece al finalizar. No se editan los tres módulos ni sus grabaciones.

## Verificación histórica de 7.3
- Demo autónoma: en Chromium con WebGL desactivado, el botón INICIAR HISTORIA inicia el mapa, la entrada al Faro abre el menú real y su botón INICIAR MISIÓN inicia la partida.
- Prueba de integración de las tres misiones: se verificó la apertura de las tres interfaces, transferencia de credencial de NODO y transición posterior. Para esta prueba se inyectaron señales de victoria, no se recorrieron manualmente todos los acertijos.
- Sin excepciones de JavaScript en estas pruebas. Se comprobaron los SHA-256 de los tres módulos originales.
- No se comprobó el rendimiento en una GPU física; la aceleración WebGL depende del navegador y del equipo. Tampoco se instaló ni compiló Angular en este entorno.
