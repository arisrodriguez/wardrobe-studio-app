# Wardrobe Studio — MVP visual

## 1. Objetivo

Construir una primera versión **visual, navegable y rápida** de Wardrobe Studio para validar cómo se verá y cómo se sentirá la aplicación antes de invertir tiempo en backend, autenticación, base de datos o lógica compleja.

Este entregable es un prototipo frontend. Debe parecer una aplicación real y permitir recorrer sus pantallas principales, con persistencia local en el navegador pero sin servicios externos.

## 2. Alcance de esta versión

- Aplicación privada de uso personal: la interfaz no necesita registro, gestión de usuarios ni multiusuario.
- Frontend solamente.
- Datos estáticos locales basados en el inventario y las combinaciones del Excel de referencia.
- Ilustraciones SVG diferenciadas por tipo de prenda y accesorio; camisas, blazers y chaquetas deben representarse con mangas largas, y la chaqueta formal debe distinguirse del blazer.
- Navegación entre pantallas y controles funcionales; el inventario y las 12 combinaciones recomendadas se persisten localmente en el navegador.
- Diseño responsive, priorizando escritorio y adaptándose a móvil.
- No conectar Supabase todavía.
- No implementar login real, RLS, Storage, API, importación/exportación de Excel ni sincronización.
- No instalar ni utilizar ExcelJS ni leer el Excel en tiempo de ejecución.
- El Excel original permanece intacto; los datos usados por la app se mantienen como archivos estáticos locales y se actualizan desde el workbook cuando se solicita.
- No construir todavía un motor que genere recomendaciones nuevas ni evaluaciones automáticas.

**Importante:** no convertir este prototipo en una arquitectura sobredimensionada. La meta es obtener una interfaz convincente y navegable con el menor trabajo razonable.

## 3. Dirección visual

Crear una experiencia de guardarropa digital con apariencia **premium, limpia y editorial**, sin parecer una tienda online ni un panel administrativo genérico.

### Estilo

- Estilo limpio y moderno: grises fríos con índigo. Separa las tarjetas del fondo y no compite con los colores de la ropa.
- Fondo general gris frío (`#EEF0F4`), superficies blancas (`#FFFFFF`), bordes `#D8DCE5` y sombra suave `0 1px 3px rgb(20 24 36 / 0.08)`.
- Fondo uniforme para las imágenes de prendas, combinaciones y perfumes (`#E4E7EE`), para que el catálogo se vea consistente y las prendas claras no se pierdan.
- Texto principal `#141824` y texto secundario `#545B6B`.
- Color principal índigo (`#4338CA`) para botones, menú activo, enlaces y foco; hover `#3730A3`; selección suave `#E8E7FB`; texto sobre color principal `#FFFFFF`.
- Acento terracota (`#C2410C`) reservado para favoritos y elementos destacados.
- Bordes de campos y selectores `#858D9D`.
- Tipografía sans-serif moderna y legible; jerarquía clara entre títulos, etiquetas y metadatos.
- Ilustraciones grandes, limpias y consistentes; priorizar que cada prenda se distinga sobre los adornos de interfaz.
- Espaciado generoso, esquinas moderadamente redondeadas e iconografía Lucide.
- Evitar gradientes llamativos, exceso de tarjetas, colores saturados y efectos decorativos innecesarios.
- Dejar un solo botón principal relleno por pantalla.
- No depender solo del color: acompañar favoritos y estados con un icono o texto.
- Enlaces de “Ver todo” y acciones de texto en índigo (`--primary`).

### Paleta de colores

| Uso | Variable | Hex |
| --- | --- | --- |
| Fondo de la app | `--bg` | `#EEF0F4` |
| Tarjetas, menú lateral y barra superior | `--surface` | `#FFFFFF` |
| Fondo de imágenes de prendas y perfumes | `--media` | `#E4E7EE` |
| Bordes de tarjetas | `--border` | `#D8DCE5` |
| Bordes de campos y selectores | `--border-input` | `#858D9D` |
| Texto principal | `--text` | `#141824` |
| Texto secundario | `--text-muted` | `#545B6B` |
| Principal (botones, menú activo, enlaces) | `--primary` | `#4338CA` |
| Principal al pasar el cursor | `--primary-hover` | `#3730A3` |
| Selección suave | `--primary-soft` | `#E8E7FB` |
| Texto sobre el color principal | `--on-primary` | `#FFFFFF` |
| Favoritos y destacados | `--accent` | `#C2410C` |

Los estilos usan estos tokens como base en `app/globals.css`, con alias semánticos para bordes, textos y estados.

La interfaz debe sentirse como una herramienta personal de estilo: discreta, ordenada y elegante.

## 4. Navegación principal

Usar un sidebar en escritorio y navegación compacta en móvil.

Secciones:
1. **Overview** — resumen del guardarropa.
2. **My Wardrobe** — inventario de prendas.
3. **Outfits** — 12 mejores combinaciones recomendadas.
4. **Outfit Builder** — crear una combinación.

La sección Combinaciones ofrece dos vistas claramente identificadas: “Mejores combinaciones” y “Todas las combinaciones”.

El nombre de producto visible será **Wardrobe Studio**. Mantener la interfaz en inglés para una apariencia de producto internacional, salvo que el proyecto ya tenga una decisión de idioma diferente.

## 5. Pantallas que debe incluir

### 5.1 Overview / Dashboard

Diseñar una página inicial con:
- Saludo breve y título “Your wardrobe, organized”.
- Métricas compactas: prendas registradas, outfits guardados, outfits activos y favoritos.
- Sección “Recently added” con 4 prendas en mini tarjetas visuales.
- Sección “Your outfits” con 3 combinaciones destacadas.
- Un bloque discreto de acceso rápido para “Build an outfit”.

Las cifras y registros son datos ficticios de demostración, claramente definidos en mocks. No presentar estos datos como información real del usuario.

### 5.2 My Wardrobe / Inventario

Mostrar:
- Título, contador de prendas y botón “Add garment”.
- Búsqueda por nombre.
- Filtros visuales por categoría, distinguiendo Blazers de Jackets.
- Selector de vista grid/list si resulta sencillo.
- Grid de prendas con ilustración, nombre, categoría, color y estado.
- Acciones para marcar favoritas, editar y eliminar prendas.
- Estado vacío y placeholder cuando una prenda no tenga imagen.

El botón de agregar debe abrir un modal con un formulario básico. Las altas y ediciones se guardan en `localStorage`; al eliminar una prenda, también se quitan sus referencias de las combinaciones.

### 5.3 Outfit details / Listado de outfits

Mostrar:
- Título “Outfits”.
- Filtros por estado: All, Active, Inactive y Draft.
- Búsqueda y filtro por ocasión.
- Tarjetas con una composición visual del outfit, nombre, ocasión, nivel de formalidad y estado.
- Acciones para abrir detalles, editar, eliminar y cambiar entre Active e Inactive.

El cambio de estado debe reflejarse inmediatamente en la tarjeta. Un outfit inactivo se conserva en la vista y puede reactivarse; no debe desaparecer ni borrarse.

Las 12 mejores combinaciones se pueden editar y eliminar. La vista de las 360 combinaciones derivadas del Excel permanece como referencia de solo lectura.

En cada tarjeta de las mejores combinaciones, las ilustraciones principales muestran nombres breves de las prendas; debajo del nombre del conjunto se listan los artículos restantes, opcionales y las medias recomendadas, sin tener que abrir el panel de detalles.

La vista de las 360 combinaciones usa el mismo resumen compacto y abre los detalles en un panel superpuesto del mismo tamaño que la tarjeta, igual que “Mejores combinaciones”. El panel muestra las prendas, medias y mangas recomendadas, y se cierra con su botón de cierre. El botón de favoritas aparece en la esquina superior derecha del título en ambas vistas.

La vista “Mejores combinaciones” contiene las 12 filas recomendadas del Excel. “Todas las combinaciones” muestra las 360 filas únicas, con búsqueda, filtros por capa y estilo, detalles y paginación para mantener manejable el listado.

### 5.4 Outfit detail

Al abrir una combinación, mostrar:
- Nombre y estado.
- Composición visual amplia.
- Prendas utilizadas separadas por categoría.
- Ocasión y formalidad.
- Acciones Edit, Duplicate, Favorite y Mark as worn.
- Notas.

“Favorite” y “Mark as worn” pueden actualizar un estado local de demostración. No crear historial persistente.

### 5.5 Outfit Builder

Esta es la pantalla más importante del prototipo.

Diseñar un constructor visual en dos zonas:
- **Área principal:** preview del outfit con las prendas seleccionadas, distribuidas como un flat-lay ordenado.
- **Panel lateral:** selectores por categoría para camisa, pantalón, chaqueta opcional, zapatos, correa, medias y accesorios.

Interacciones mínimas:
- Elegir una prenda de cada categoría.
- Reemplazar una prenda seleccionada.
- Quitar chaqueta o accesorios opcionales.
- Ver el preview actualizado al cambiar la selección.
- Introducir nombre, ocasión y formalidad.
- Botón “Save outfit” que añade el outfit al estado local y muestra confirmación visual.

No implementar todavía algoritmos que decidan si una combinación es elegante o correcta.

### 5.6 Add / Edit garment

Formulario visual sencillo con:
- Nombre.
- Categoría.
- Marca opcional.
- Color.
- Patrón opcional.
- Nivel de formalidad.
- Notas.
- Área de carga de imagen simulada o selector de imagen local si es fácil de implementar.

Validar los campos obligatorios y persistir las altas, ediciones y eliminaciones en `localStorage`. Los cambios no se sincronizan entre dispositivos ni se envían a un backend.

## 6. Datos de demostración

Mantener los datos del Excel en archivos estáticos locales, separados de los componentes:
- 29 tipos de artículos y 32 unidades en el inventario actual.
- 12 mejores combinaciones para la vista principal.
- 360 combinaciones únicas en la vista “Todas las combinaciones”.
- Los accesorios y las mangas recomendadas se muestran como parte del detalle de cada combinación.

La app no importa ni interpreta el workbook durante su ejecución. El JSON local de combinaciones se genera a partir de la hoja “Todas las combinaciones”; el Excel original no se modifica.

Usar identificadores locales estables para relacionar prendas y outfits. No asumir que estos identificadores son UUID definitivos de base de datos.

No inventar ni utilizar fotografías que se hagan pasar por fotografías reales del guardarropa. Las imágenes de muestra deben entenderse como contenido de demostración.

## 7. Stack recomendado para el prototipo

Si el repositorio ya tiene una configuración funcional, reutilizarla y no reinstalar dependencias sin necesidad. Si se empieza desde cero:
- Next.js App Router.
- TypeScript.
- Tailwind CSS.
- shadcn/ui para componentes básicos.
- Lucide para iconos.
- React state para interacciones locales.

No agregar Supabase, ORM, ExcelJS, servicios de IA, librerías de gráficos ni gestión compleja de estado en esta etapa.

## 8. Componentes sugeridos

Mantener componentes pequeños y reutilizables:
- `AppSidebar`
- `AppHeader`
- `PageHeading`
- `StatCard`
- `GarmentCard`
- `GarmentGrid`
- `CategoryFilter`
- `OutfitCard`
- `OutfitPreview`
- `OutfitBuilder`
- `GarmentPicker`
- `StatusBadge`
- `GarmentFormDialog`

No crear abstracciones innecesarias. Priorizar legibilidad y velocidad.

## 9. Criterios de aceptación

El MVP visual se considera listo cuando:
- La aplicación inicia localmente sin errores.
- Se puede navegar entre Overview, My Wardrobe, Outfits y Outfit Builder.
- Las pantallas comparten un mismo sistema visual.
- La vista de inventario permite buscar y filtrar prendas del armario.
- Se puede abrir el detalle de un outfit.
- La sección Combinaciones permite cambiar entre las 12 mejores y las 360 combinaciones completas; estas últimas se pueden buscar, filtrar y paginar.
- Se puede cambiar un outfit entre Active e Inactive desde la interfaz.
- Se pueden editar y eliminar prendas y las 12 combinaciones recomendadas; los cambios sobreviven una recarga en el mismo navegador.
- El Outfit Builder permite seleccionar prendas y actualizar el preview.
- Se puede guardar un outfit de demostración en memoria.
- Los formularios y modales principales abren, cierran y responden.
- El diseño funciona en escritorio y móvil.
- No existe conexión a Supabase ni procesamiento del Excel.

## 10. Fuera de alcance

No implementar en esta etapa:
- Autenticación real ni recuperación de contraseña.
- Supabase, PostgreSQL, migraciones o RLS.
- Persistencia entre sesiones.
- Subida real de imágenes a Storage.
- Importación automática, exportación o sincronización de Excel.
- Evaluación automática de estilo, puntuaciones o IA.
- Recomendaciones inteligentes.
- Historial real de uso.
- Gestión de usuarios o multiusuario.
- Despliegue de producción.

## 11. Instrucciones para el agente de desarrollo

1. Antes de programar, inspecciona el repositorio y reutiliza la configuración existente.
2. Implementa exclusivamente el MVP visual descrito en este documento.
3. No intentes completar la especificación funcional completa todavía.
4. No conectes servicios externos ni agregues backend.
5. Crea datos mock aislados de los componentes de interfaz para facilitar su sustitución posterior por Supabase.
6. Mantén las interacciones locales con React state y evita persistencia en localStorage salvo que sea imprescindible para una demostración; por defecto, reiniciar la página puede restablecer los mocks.
7. Comprueba manualmente las rutas, estados, formularios y responsive layout.
8. Ejecuta lint, typecheck y build disponibles en el proyecto; corrige los errores introducidos.
9. Al finalizar, entrega un resumen de pantallas implementadas, interacciones funcionales y limitaciones conocidas.
10. No cambies ni elimines archivos del proyecto que no sean necesarios para este prototipo.

**Resultado esperado:** una primera versión de Wardrobe Studio que se pueda abrir en el navegador, recorrer y evaluar visualmente, sin backend ni complejidad innecesaria.
