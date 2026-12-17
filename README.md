# Wardrobe Studio

Aplicación web para organizar un armario personal y crear combinaciones de ropa. La interfaz está disponible en español e inglés.

## Funcionalidades

- Consultar y filtrar prendas por categoría, buscarlas y gestionar su información.
- Crear y editar combinaciones de prendas, con ocasión, formalidad, estado y recomendaciones.
- Explorar las combinaciones recomendadas y las 360 combinaciones de referencia.
- Gestionar perfumes y buscarlos por nombre, marca o nota en la colección y la lista de deseos.
- Marcar prendas, combinaciones y perfumes como favoritos.
- Cambiar el idioma de la interfaz entre español e inglés.
- Consultar un resumen del armario y de las combinaciones desde la página de inicio.

## Tecnologías

- Next.js 16 con App Router
- React 19 y TypeScript
- Tailwind CSS 4
- Lucide React

## Requisitos

- Node.js compatible con Next.js 16
- npm

## Desarrollo local

```bash
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

```bash
npm run dev    # Servidor de desarrollo
npm run lint   # Análisis estático con ESLint
npm run build  # Compilación de producción
npm run start  # Servidor de producción (después de compilar)
npm run test:e2e # Pruebas end-to-end con Playwright (requiere build)
```

Para ejecutar las pruebas end-to-end localmente por primera vez, instala Chromium con `npx playwright install chromium`. Las pruebas usan el servidor de producción generado por `npm run build` y se ejecutan sin abrir una ventana del navegador.

## Secciones de la aplicación

| Ruta | Descripción |
| --- | --- |
| `/` | Resumen del armario y combinaciones destacadas |
| `/wardrobe` | Inventario y gestión de prendas |
| `/perfumes` | Colección de perfumes y lista de deseos |
| `/outfits` | Combinaciones recomendadas y guardadas |
| `/all-combinations` | Catálogo de combinaciones de referencia |
| `/builder` | Creación de combinaciones |
| `/favorites` | Prendas, combinaciones y perfumes favoritos |

## Datos y persistencia

La aplicación inicia con datos de ejemplo definidos en `app/data/mock-wardrobe.ts`. Los cambios en prendas y combinaciones se guardan en el almacenamiento local (`localStorage`) del navegador y no se sincronizan entre dispositivos. Los perfumes que agregues, con imágenes opcionales, se guardan en IndexedDB del navegador y tampoco se sincronizan entre dispositivos. Los favoritos de prendas, combinaciones y perfumes, así como el idioma seleccionado, se mantienen en memoria y se reinician al recargar la página. No hay autenticación ni una base de datos remota conectada en esta versión.

Las 360 combinaciones de referencia se derivan de los datos del proyecto y se presentan como catálogo. La documentación de `docs/` incluye especificaciones, la hoja de datos de referencia y una hoja de ruta para una futura versión multiusuario.

## Despliegue

El proyecto puede desplegarse en [Vercel](https://vercel.com/) conectando el repositorio y usando los comandos estándar de Next.js. Esta versión no requiere variables de entorno.

## CI y promoción de ramas

El flujo de GitHub Actions ejecuta `npm ci`, ESLint, la compilación de producción y las pruebas end-to-end de Playwright en modo headless en pushes a `develop`, `qa` o `main`, y en pull requests hacia `develop` o `qa`. Cuando un push a `develop` pasa las validaciones, el mismo commit se promueve a `qa` y se crea o actualiza un pull request de `qa` a `main`. El título de la PR y del commit de squash en `main` toma el asunto descriptivo del commit validado; el cuerpo conserva su SHA de origen. Si GitHub todavía está calculando el estado de la PR, el workflow reintenta activar el auto-merge hasta cinco veces. Ese PR usa la validación ya completada para el mismo commit en `develop`, sin iniciar un run redundante que requiera aprobación. La rama `main` se actualiza cuando pasan los checks requeridos; no hace falta crear ni aprobar el PR manualmente. Los reportes de Playwright quedan disponibles como artifact de la ejecución.

Para esta promoción automática, habilita **Allow auto-merge** en la configuración del repositorio y **Allow GitHub Actions to create and approve pull requests** en **Settings → Actions → General → Workflow permissions**. La protección de `main` debe permitir el auto-merge con el check `Validate` y no exigir aprobaciones. El flujo usa `GITHUB_TOKEN` para actualizar `qa` y gestionar el pull request; no realiza aprobaciones.

Si actualizas esos permisos después de una ejecución fallida, un nuevo push inicia otra ejecución con la configuración actualizada.
