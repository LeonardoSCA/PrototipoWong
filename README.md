# Wong · Cencosud Circular Stock (prototipo)

Sitio estático de demostración: tienda cliente + panel administrador. No requiere compilación ni variables de entorno.

## Acceso demo

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Cliente | `cliente@wong.pe` | `123` |
| Administrador | `admin@cencosud.com` | `123` |

Entrada: `index.html` (o la raíz del dominio en producción).

## Prueba local

Necesitas servir por HTTP (los JSON se cargan con `fetch`):

```bash
cd /ruta/al/proyecto
python3 -m http.server 8080
```

Abre [http://localhost:8080/index.html](http://localhost:8080/index.html).

## Subir a GitHub

1. Crea un repositorio vacío en GitHub (sin README si ya tienes uno aquí).
2. En la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Prototipo Circular Stock listo para despliegue"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

También puedes arrastrar la carpeta en la web de GitHub o usar GitHub Desktop; lo importante es que **la raíz del repo** contenga `index.html`, `vercel.json`, `css/`, `js/` y `data/`.

## Publicar en Vercel (desde GitHub)

1. Entra en [vercel.com](https://vercel.com) e inicia sesión (con la misma cuenta de GitHub si quieres).
2. **Add New… → Project** e importa el repositorio.
3. Ajustes recomendados (Vercel suele detectarlos solos gracias a `vercel.json` y `package.json`):
   - **Framework Preset:** Other
   - **Root Directory:** `.` (raíz del repo)
   - **Build Command:** vacío
   - **Output Directory:** `.` o déjalo por defecto
   - **Install Command:** vacío
4. **Deploy**. Cada `git push` a `main` puede redeplegar automáticamente si activas esa opción.

URL típica: `https://tu-proyecto.vercel.app/` → abre el login.

### Qué hace `vercel.json`

- Marca el proyecto como **estático** (sin build).
- **Redirecciones** de rutas cortas (`/donaciones`, `/impacto`, etc.) a `proposito.html` con anclas.
- **Cabeceras** para JSON y archivos estáticos (caché razonable en demo).

## Estructura principal

- Páginas HTML en la raíz
- `css/`, `js/` — estilos y lógica (módulos ES)
- `data/` — catálogo, analytics y semillas JSON

El carrito, impacto y donaciones admin usan `localStorage` en el navegador (comportamiento de prototipo).