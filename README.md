# Compras Gatil 🐱

Web app simple para que los colaboradores del Centro de Investigación Felina
(CIF) reporten materiales que se están acabando o se necesitan, y para que el
administrador gestione esas solicitudes desde un panel con checklist.

## Cómo funciona

- **`/solicitar`** — pública, sin login. Cualquier colaborador entra desde su
  celular y llena: material, cantidad, quién lo pide (opcional) y observación
  (opcional).
- **`/admin`** — protegida con una contraseña simple. Muestra dos secciones,
  "Pendientes" y "Resueltos", con un contador (badge) de pendientes, un check
  para marcar un ítem como comprado/resuelto, y un botón para eliminarlo. Se
  actualiza sola cada 10 segundos.

## Stack

- **Next.js** (App Router, TypeScript) — frontend + backend en un solo
  proyecto.
- **Tailwind CSS** — estilos mobile-first.
- **SQLite** vía `better-sqlite3` — un solo archivo, sin servidor de base de
  datos que mantener.
- **Auth admin**: contraseña fija (variable de entorno `ADMIN_PASSWORD`),
  sesión vía cookie httpOnly firmada.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # y define ADMIN_PASSWORD
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

La base de datos SQLite se crea automáticamente en `./data/compras-gatil.db`
(carpeta ignorada por git).

## Variables de entorno

| Variable         | Descripción                                             | Requerida |
| ---------------- | -------------------------------------------------------- | --------- |
| `ADMIN_PASSWORD` | Contraseña para entrar al panel `/admin`.                | Sí        |
| `DATA_DIR`       | Carpeta donde se guarda el archivo SQLite. Por defecto `./data`. En producción debe apuntar a un disco persistente. | No |

## Deploy en Railway

Este repo incluye `railway.toml` con la configuración de build/start.

1. Crea un proyecto nuevo en [Railway](https://railway.app) y conéctalo a
   este repositorio de GitHub (branch a desplegar: la que quieras que sea
   producción).
2. En **Variables**, agrega:
   - `ADMIN_PASSWORD` = la contraseña que quieras usar.
   - `DATA_DIR` = `/data`
3. Agrega un **Volume** (Railway → tu servicio → **Volumes** → *New
   Volume*), y móntalo en la ruta `/data`. Esto es importante: sin volumen
   persistente, la base de datos SQLite se perdería en cada nuevo deploy
   (el filesystem del contenedor es efímero).
4. Railway detecta automáticamente que es un proyecto Next.js (Nixpacks) y
   corre `npm run build` y luego `npm run start`. No hace falta Dockerfile.
5. Una vez desplegado, comparte la URL pública con los colaboradores para
   `/solicitar`, y usa `/admin` (con la contraseña) para gestionar las
   compras.

### Notas

- No hay notificaciones push; el panel admin se refresca solo cada 10s y
  muestra un contador de pendientes en el header.
- Si necesitas cambiar la contraseña de admin, solo actualiza la variable
  `ADMIN_PASSWORD` en Railway y redeploy — las sesiones viejas dejan de ser
  válidas automáticamente.
