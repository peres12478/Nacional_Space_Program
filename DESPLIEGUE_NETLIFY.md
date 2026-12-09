# NSP 8.9 - Despliegue corregido para Netlify

## 1. Servidor existente

El frontend Angular se publica en Netlify y el backend Node se ejecuta en un alojamiento Node independiente con HTTPS y almacenamiento persistente. No hace falta migrar SQLite si ese alojamiento garantiza un disco persistente y una sola instancia.

En el servicio del backend configura:

- Node.js 22.13 o superior (rama 22 LTS recomendada para este proyecto).
- Comando de inicio: `npm run start:backend` (o `node server.cjs --lan`).
- `NODE_ENV=production`.
- `NSP_ALLOWED_ORIGINS=https://nacional-space-program.netlify.app` (incluye otros dominios propios, separados por comas, solo si son necesarios).
- `NSP_DATA_DIR` apuntando al directorio persistente que hayas montado. Si ya tienes una base, haz una copia de seguridad consistente de SQLite y conserva su ubicación; no la subas a GitHub.
- El alojamiento proporciona `PORT`; el servidor escucha en 0.0.0.0 en producción.

El backend utiliza únicamente módulos nativos de Node. El comando de inicio usa el HTML de demostración incluido y no necesita compilar Angular en el servidor. El registro de cuentas nuevas funciona; en producción ya no se crea automáticamente la cuenta de demostración de contraseña débil. Si tu base existente contiene esa cuenta, cambia su contraseña o retírala de forma segura antes de publicar. La corrección no es una auditoría integral de seguridad.

Comprueba primero `https://TU-BACKEND/api/health`: debe devolver JSON `{"ok":true,"service":"national-space-program"}` y HTTP 200. `/api/session` sin token debe devolver JSON con HTTP 401. Usa HTTPS real, no localhost ni una dirección privada.

## 2. Netlify

Sube estos archivos al mismo repositorio de GitHub (no subas el ZIP como único archivo). Conserva los cambios que hayas hecho después de la versión 8.9. Elimina reglas de redirección antiguas incompatibles y comprueba que el directorio base apunte a la raíz donde están package.json y netlify.toml.

En Netlify, agrega una variable de entorno de compilación:

- `BACKEND_URL` = URL HTTPS real del backend, sin `/api` ni otra ruta (ejemplo ilustrativo: `https://mi-backend.example.com`).

`netlify.toml` fija:

- Build command: `npm run build:netlify`
- Publish directory: `dist/nsp-hub/browser`
- Node: 22

El script comprueba BACKEND_URL y genera `_redirects` en el directorio publicado después de compilar. La regla `/api/*` va primero y conserva `/api/` en el destino; la regla `/* /index.html 200` va después. Así funcionan las recargas directas de Angular y las llamadas a la API. No cambies las llamadas relativas de fetch ni habilites CORS abierto.

Lanza un nuevo despliegue (Clear cache and deploy site si persiste una compilación anterior).

## 3. Verificar

- `https://nacional-space-program.netlify.app/api/health` devuelve HTTP 200 y JSON, no HTML.
- `https://nacional-space-program.netlify.app/api/session` sin token devuelve HTTP 401 y JSON, no 404.
- Abre `/login` y `/registro` directamente y recarga; no deben aparecer errores 404.
- Registra una cuenta de prueba, inicia sesión, comprueba guardado y vuelve a entrar.
- Si falla, abre DevTools > Network, selecciona la petición fallida y revisa Request URL, Status y Response.

## 4. Pruebas y límites

`npm test` (43 pruebas unitarias), `python tests/test_login_layout.py` (Chromium, 24 casos de login/registro con los dos tipos de contenedor), `python tests/test_deployment.py` (backend real con base temporal). Los tests visuales usan el mismo JS/CSS de la demo generada y reproducen el contenedor Angular; no son una compilación Angular completa. Instalar Angular en el entorno de revisión falló por resolución DNS de npm, y no fue posible verificar el dominio real ni el backend externo. Ejecuta `npm install`, luego `npm run build:netlify` con BACKEND_URL configurada antes de publicar. No se incluyen credenciales, base de datos ni URL del backend real porque no fueron suministradas.
