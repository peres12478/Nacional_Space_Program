## Miguel Ángel Pérez García

# National Space Program

**Versión 8.9 · Proyecto educativo de astronomía y exploración interactiva**

National Space Program (NSP) combina una historia de exploración en 3D con una enciclopedia astronómica conectada a fuentes científicas por Internet. El acceso de NSP es la puerta de entrada: un usuario puede registrarse, iniciar sesión, consultar información del universo o continuar su propia partida.

Es un proyecto independiente de carácter educativo. No es una aplicación oficial de NASA, Wikipedia ni de sus instituciones asociadas.

## Características

- **Acceso:** registro con nombre de usuario, correo y contraseña; inicio de sesión por usuario o correo. Sesión persistente validada en el servidor, con una vigencia de 30 días.
- **Historia:** explora una base espacial en 3D y completa tres misiones conectadas: El Faro (exploración y acertijos), NODO (rompecabezas de terminal ficticia) e Infiltración (escape y acertijos). Las misiones se desbloquean según el progreso.
- **Guardado:** partidas independientes por cuenta, persistencia en SQLite y checkpoint al obtener la llave de la última misión. Volver a jugar tras completar la historia reinicia la partida, no la cuenta.
- **Enciclopedia:** búsqueda de artículos astronómicos, fichas de exoplanetas, imagen del día, asteroides cercanos a la Tierra y catálogo histórico de binarias de rayos X. Lectura vertical, rutas individuales y temas automático, claro y oscuro.
- **Audio:** composición original de piano ambiental «Luz distante», sintetizada mediante Web Audio en el login, el registro, el portal y la enciclopedia. Las notas tienen ataque y caída natural, reverberación breve y pausas; no hay un acorde sostenido constante. Un único canal compartido entre estas pantallas, sin descargas ni controles de silencio adicionales. No contiene música de terceros. Se detiene al entrar al juego para que no compita con sus sonidos propios. El mundo principal y los tres minijuegos conservan la mezcla original, con una etapa de salida común de 1,5× (+3,52 dB) y protección de picos, sin añadir sonidos nuevos ni alterar sus controles.

- **Easter eggs:** el emblema del cohete del encabezado activa un lanzamiento breve con estela y efecto sonoro. No altera el progreso ni cambia la ruta. Se conservan el agujero negro interactivo y el acceso al video del teseracto. El favicon de la pestaña es decorativo.

## Requisitos y puesta en marcha

- Node.js 22 LTS (22.13 o superior, con `node:sqlite`).
- Chrome o Edge actualizado; teclado y ratón recomendados para el juego.
- Conexión a Internet para consultar las fuentes científicas y, en modo Angular, instalar las dependencias iniciales.

### Opción A: ejecución directa (Windows)

1. Descomprime el proyecto en una carpeta.
2. Ejecuta `INICIAR_NSP.bat`.
3. Abre [http://localhost:4200](http://localhost:4200) en el navegador.
4. Mantén el servidor abierto mientras utilizas la aplicación.

No necesitas `npm install` para esta modalidad. En cualquier sistema compatible puedes ejecutar `node server.cjs` desde la carpeta raíz. El HTML generado `DEMO_SIN_INSTALAR.html` necesita el servidor para acceder a las cuentas, las partidas y las APIs; no se recomienda abrirlo mediante `file://`.

### Opción B: desarrollo con Angular

```bash
npm install
npm run start:angular
```

En Windows también puedes ejecutar `INICIAR_ANGULAR.bat`. El comando compila el frontend y arranca el servidor Node que sirve la aplicación en el puerto 4200. No ejecutes las dos modalidades simultáneamente en el mismo puerto.

El repositorio incluye una cuenta de demostración preconfigurada para el entorno local. Su contraseña es débil por diseño; no publiques el servidor con esa cuenta activa. Los usuarios nuevos deben establecer una contraseña de al menos seis caracteres. El registro local no verifica la titularidad del correo.

> **Audio en el navegador:** por las políticas de reproducción automática, el ambiente empieza tras el primer clic, toque o pulsación de tecla permitida. Si recargas la página, puede requerirse una nueva interacción. No se reproduce cuando la página está oculta. El volumen final depende del dispositivo y del mezclador del sistema operativo.

## Navegación

Las rutas privadas validan la sesión; las rutas de misiones verifican que exista el progreso correspondiente.

| Ruta | Función |
| --- | --- |
| `/login`, `/registro` | Acceso y creación de cuenta |
| `/inicio` | Portal de selección: enciclopedia o juego |
| `/wikipedia` | Buscador astronómico (`?q=` conserva la consulta) |
| `/wikipedia/articulo/:id` | Artículo individual |
| `/wikipedia/imagen-del-dia` | Imagen astronómica del día |
| `/wikipedia/asteroides` | Catálogo de objetos cercanos a la Tierra |
| `/wikipedia/agujeros-negros` | Catálogo HEASARC |
| `/juego` | Menú de historia y mundo principal |
| `/juego/faro`, `/juego/nodo`, `/juego/infiltracion` | Misiones de la historia |

Angular utiliza Router, RouterOutlet, AuthGuard y carga diferida del motor. La edición directa implementa el mismo contrato de URLs mediante History API; no ejecuta el framework Angular. Las rutas de juego comparten un motor persistente, en lugar de crear una partida nueva en cada transición.

## Controles del juego

| Tecla | Acción |
| --- | --- |
| W, A, S, D | Moverse |
| Ratón | Mirar alrededor |
| E | Interactuar |
| Shift | Correr (mundo principal) |
| C | Agacharse |
| Espacio | Saltar, frenar o interactuar en desafíos específicos |
| Esc | Pausa en el mundo principal y El Faro |

NODO y la última misión no tienen menú de pausa. Cada misión presenta sus instrucciones particulares. Si pierdes, puedes reintentar esa misión sin borrar las anteriores. En la última misión, el checkpoint posterior a la llave evita repetir la primera parte del escape. Al terminar la historia, FIN da paso a las opciones de volver a jugar o regresar al portal.

## Fuentes de información astronómica

La enciclopedia consulta datos mediante `fetch` al backend de NSP, que solicita información a las fuentes externas por HTTPS. Las búsquedas se clasifican por temática astronómica y pueden complementarse con datos especializados de exoplanetas. El filtro es heurístico, no una clasificación científica infalible.

| Fuente | Contenido | Endpoint local |
| --- | --- | --- |
| [MediaWiki](https://www.mediawiki.org/wiki/API:Search) | Artículos y conceptos de astronomía y física | `/api/astronomy/search?q=...`, `/api/astronomy/article?id=...` |
| [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) | Datos de planetas extrasolares | Complementa `/api/astronomy/search` |
| [NASA APOD](https://apod.nasa.gov/) | Imagen o publicación astronómica del día | `/api/astronomy/apod` |
| [NASA NeoWs](https://api.nasa.gov/) | Asteroides y acercamientos | `/api/astronomy/asteroids` |
| [NASA HEASARC](https://heasarc.gsfc.nasa.gov/) | Datos del catálogo histórico XRBCAT | `/api/astronomy/black-holes` |

La sección HEASARC corresponde a una selección de sistemas de binarias de rayos X clasificados históricamente como agujeros negros; no es un censo exhaustivo ni una confirmación actual de todos los objetos. Algunas fuentes presentan datos en inglés. Los artículos e imágenes mantienen sus enlaces de origen y créditos. No se copian los artículos a SQLite; las respuestas pueden almacenarse temporalmente en memoria para reducir peticiones repetidas. Si una fuente falla, se muestran avisos en lugar de datos inventados.

NeoWs utiliza `DEMO_KEY` de manera predeterminada, sujeto a límites de NASA. Para usar una clave propia, configúrala en el servidor (no en el frontend):

```powershell
$env:NASA_API_KEY = "TU_CLAVE"
node server.cjs
```

## Arquitectura y responsabilidades

```text
Angular / edición directa (HTML, CSS, TypeScript y JavaScript)
    |-- NSP: autenticación, registro y portal
    |-- Enciclopedia: búsqueda, artículos y catálogos
    |-- Juego: motor 3D y tres minijuegos
    |-- Audio ambiental: Web Audio API
    |
    +-- Fetch / HTTP --> Node.js (server.cjs)
                            |-- database.cjs --> SQLite
                            +-- astronomy.cjs --> APIs externas
```

```text
src/
  app/
    app.routes.ts              Rutas de Angular
    auth.service.ts            Servicio de autenticación
    guards/auth.guard.ts       Protección de rutas
    routed-page.component.*   Montaje y ciclo de vida por ruta
    portal/                   Menú de selección
    encyclopedia/             Enciclopedia y controladores
    story-menu/               Menú de historia
    faro-menu/                Menú de El Faro
    pause-menu/               Pausa y controles
    ending-menu/              Pantalla final
    rocket-launch/            Emblema y animación de lanzamiento
    ambient-audio.js          Canal ambiental compartido
    menu-piano.js             Partitura original y síntesis de piano
  login/                      Interfaz y sesión de NSP
  game/                       Motor 3D y módulos originales
  assets/                     Recursos audiovisuales
scripts/                      Generación de plantillas y demo
server.cjs                    Servidor HTTP y API autenticada
astronomy.cjs                 Adaptadores de fuentes científicas
database.cjs                 Usuarios, sesiones y partidas SQLite
tests/                       Pruebas de lógica e integración
```

El proyecto mantiene una arquitectura híbrida: los componentes de interfaz se organizan por responsabilidad, con archivos HTML, CSS, TypeScript/JavaScript y pruebas `*.spec.ts` donde corresponde. El motor 3D y los tres minijuegos conservan su implementación JavaScript heredada. Así se puede evolucionar la estructura Angular sin reescribir el juego completo de una vez.

## Cuentas, guardado y copias de seguridad

El servidor crea automáticamente `data/nsp.sqlite` (y archivos auxiliares de SQLite). Guarda las cuentas, los hashes de contraseña, los hashes de tokens de sesión y las partidas. El navegador conserva el token y preferencias locales; el backend valida las operaciones privadas.

Para actualizar desde otra versión 8.x:

1. Detén el servidor anterior.
2. Haz una copia de seguridad de **toda la carpeta `data/`**.
3. Copia esa carpeta a la raíz de la nueva versión antes de arrancarla.
4. Inicia sesión o recupera la sesión existente en el mismo navegador y origen.

No borres la carpeta `data/` si deseas conservar usuarios y partidas. No la subas a GitHub: contiene información privada. La aplicación está diseñada para desarrollo local, no como servicio público listo para producción. Un despliegue público requiere HTTPS, gestión segura de credenciales y una revisión adicional de seguridad.

## Desarrollo y pruebas

```bash
npm run build:demo    # Regenera el HTML de ejecución directa desde el código fuente
npm test              # Pruebas unitarias de Node/TypeScript
npm run test:angular # Pruebas Angular con Jasmine/Karma (requiere dependencias)
npm run test:browser # Integración de rutas, guardado y pausas
npm run test:audio   # Audio real de Chromium y transiciones entre pantallas
npm run test:game-audio # Salida de audio de las cuatro escenas
```

Las pruebas de navegador necesitan Python, Playwright y Chromium; los scripts están preparados para un entorno Linux con `/usr/bin/chromium`. Usan una base SQLite temporal y un puente de prueba hacia Node; las respuestas astronómicas son simuladas. No modifican las partidas reales.

La revisión final 8.9 superó 41 pruebas unitarias, 54 comprobaciones de piano y navegación, 23 de audio de escenarios y 64 de rutas y pausas. Se verificó la salida de Web Audio de las cuatro escenas. Los resultados y limitaciones están en `PRUEBAS_8_9.txt`. Las revisiones anteriores se conservan en sus respectivos archivos de pruebas.
