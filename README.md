# UNIMO Voice Studio - Frontend

Frontend del sistema Catrina de la Universidad Montrer. Interfaz web institucional para preparar texto, configurar voces y solicitar generación de audio TTS. Incluye vistas de podcast, biblioteca, supervisión, usuarios, servidor, modelos y perfil.

> Este repositorio contiene el frontend. No incluye el servidor de API; las vistas de usuarios, historial, métricas y estado técnico muestran datos de demostración hasta conectar sus endpoints.

## Requisitos

- Node.js `22.18.x` o `24.11.0+`.
- npm `10+` (incluido con Node.js).

Se recomiendan esas versiones porque algunas dependencias actuales requieren Node `22.18.0` o `24.11.0` en adelante.

## Versiones del proyecto

La aplicación está en desarrollo (`0.0.0`). Versiones directas actualmente instaladas:

| Paquete | Versión |
| --- | ---: |
| Vue | `3.5.48` |
| Vue Router | `5.7.6` |
| Pinia | `4.1.1` |
| `@types/node` | `26.6.12` |
| Vite | `8.4.5` |
| `@vitejs/plugin-vue` | `6.1.2` |
| `@vue/tsconfig` | `0.9.1` |
| `vue-tsc` | `3.4.4` |
| Tailwind CSS | `4.3.5` |
| `@tailwindcss/vite` | `4.3.5` |
| TypeScript | `6.0.3` |
| `@vitejs/devtools` y plugins | `0.9.2` |

`package.json` define los rangos semver y `package-lock.json` registra las versiones exactas resueltas. Para reproducir la instalación usa `npm ci`; no borres ni regeneres el lockfile para una instalación normal.

## Instalación y ejecución

Abre PowerShell en la raíz de `unimo-voice-studio` y ejecuta:

```powershell
npm ci
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Edita `.env.local` y asigna la URL base que use tu backend:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
```

El puerto es un ejemplo; reemplázalo por la dirección real de la API. Después inicia el frontend:

```powershell
npm run dev
```

Comandos disponibles:

```powershell
npm run build    # Verifica TypeScript y genera dist/
npm run preview  # Sirve localmente el build de dist/
```

Si aún no existe `.env.local`, en Linux o macOS usa `cp .env.example .env.local`.

## Versionamiento de dependencias

- En una instalación limpia o de CI: `npm ci`. Instala lo fijado en `package-lock.json` sin modificarlo.
- Al agregar una dependencia: `npm install nombre-paquete`. Revisa y conserva los cambios de `package.json` y `package-lock.json`.
- No actualices las dependencias con `npm update` como parte de una instalación normal; úsalo sólo cuando se haya decidido actualizar y probar versiones.
- La versión publicada del producto debe actualizarse con semver en `package.json` (`MAJOR.MINOR.PATCH`) cuando se prepare una entrega.

## Conexión con el backend TTS

El cliente HTTP está centralizado en [`src/services/ttsApi.ts`](./src/services/ttsApi.ts). Las rutas que usa actualmente son un contrato provisional:

| Método y ruta | Solicitud | Respuesta esperada |
| --- | --- | --- |
| `POST /api/v1/tts/generate` | `{ "text": "...", "voice_id": "es_MX_1", "speed": 1 }` | Audio binario; opcionalmente `Content-Disposition` para el nombre del archivo. |
| `POST /api/v1/tts/dialogue/generate` | `voice_a_id`, `voice_b_id` y `utterances` con `speaker` (`A` o `B`) y `text`. | Audio binario. |
| `POST /api/v1/tts/normalize` | `{ "text": "..." }` | `{ "normalized_text": "..." }`. |

Ajusta las rutas o los formatos en `ttsApi.ts` si el backend acuerda un contrato diferente. Si `VITE_API_BASE_URL` no está configurada, las acciones de TTS muestran un error en la interfaz.

El frontend limita cada generación a 20,000 caracteres en total (también sumando las intervenciones del diálogo). La duración mostrada es una estimación local basada en el texto y no sustituye la duración del audio generado; confirmen el límite con el backend al cerrar el contrato.

## Integración de usuarios

El backend debe implementar estas rutas en su propio proyecto (routers/controladores, validación, persistencia y permisos). Los nombres son una propuesta para acordar entre backend y frontend, no endpoints ya disponibles:

| Método y ruta propuesta | Uso |
| --- | --- |
| `GET /api/v1/users` | Lista de usuarios para la pantalla de gestión. |
| `POST /api/v1/users` | Registro de usuario; recibe correo institucional y rol. |
| `GET /api/v1/users/me` | Perfil del usuario autenticado. |
| `GET /api/v1/users/{id}/history` | Audios e historial del usuario seleccionado. |

Ejemplos de formatos que puede devolver la API:

```json
{
  "data": [
    {
      "id": "user-123",
      "full_name": "Nombre Apellido",
      "email": "nombre@unimo.edu.mx",
      "role": "creator",
      "audios_generated": 12,
      "last_access": "2026-12-29T20:30:00Z"
    }
  ]
}
```

```json
{
  "id": "user-123",
  "full_name": "Nombre Apellido",
  "email": "nombre@unimo.edu.mx",
  "role": "creator"
}
```

El registro podría recibir:

```json
{
  "email": "nombre@unimo.edu.mx",
  "role": "creator"
}
```

En el frontend, los valores demostrativos de la tabla y el formulario están en [`src/components/UserManagement.vue`](./src/components/UserManagement.vue); el perfil fijo está en [`src/components/UserProfile.vue`](./src/components/UserProfile.vue). Al acordar el contrato, se recomienda agregar `src/services/usersApi.ts` para las llamadas HTTP y reemplazar esos valores por datos reactivos de la API.

Antes de conectar, definan también cómo se autentican las solicitudes (cookie de sesión o token), los roles permitidos y la política CORS para el origen del frontend.
