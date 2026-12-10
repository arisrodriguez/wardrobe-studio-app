# Wardrobe Studio
## Especificaciones funcionales y técnicas para desarrollo asistido por IA

**Estado:** Especificación inicial aprobada  
**Tipo de producto:** Aplicación web cloud, privada y de uso personal (un único usuario autorizado)  
**Objetivo:** Administrar mi inventario personal de prendas, crear y evaluar outfits utilizando fotografías reales, y mantener mi información segura y aislada en la nube.

---

## 1. Visión del producto

Wardrobe Studio será una aplicación web para registrar prendas, organizar un guardarropa, crear combinaciones completas y recibir evaluaciones de estilo explicables. Debe permitir visualizar outfits con imágenes reales de las prendas del usuario, guardar combinaciones, marcarlas como favoritas y mantener un historial.

El proyecto también debe demostrar buenas prácticas de ingeniería de software y servir como proyecto de portafolio profesional.

### Principios fundamentales

1. **Supabase es la fuente oficial y única de datos de la aplicación.**
2. **El usuario conserva el control.** Los cambios en prendas y outfits se realizan desde la aplicación mediante acciones explícitas.
3. **Identidad estable.** Cada prenda y outfit tendrá un UUID persistente como identificador técnico dentro de la base de datos.
4. **No destruir información.** Archivar o desactivar registros no debe borrar físicamente sus datos ni su historial.
5. **Imágenes reales.** Las fotografías de las prendas del usuario son la representación principal; no sustituirlas por imágenes genéricas.
6. **Seguridad desde el inicio.** Mis datos y archivos deben estar protegidos mediante autenticación, autorización del servidor y políticas RLS.
7. **Reglas explicables.** Las evaluaciones de outfits deben indicar por qué una combinación recibe determinada puntuación o recomendación.
8. **Uso personal.** La aplicación estará destinada exclusivamente a una cuenta propietaria. No implementar registro público, invitaciones ni administración de múltiples usuarios.
9. **Seguridad cloud.** Toda la aplicación y sus datos deben permanecer protegidos mediante autenticación, autorización del lado servidor, RLS y Storage privado.

---

## 2. Alcance funcional

### 2.1 Autenticación y perfil

- Inicio y cierre de sesión para una única cuenta autorizada.
- Autenticación mediante Supabase Auth con credenciales de correo electrónico y contraseña.
- Recuperación segura de contraseña.
- No ofrecer registro público ni creación de cuentas desde la interfaz. La cuenta propietaria se creará mediante un proceso administrativo seguro en Supabase.
- Perfil básico asociado a la cuenta propietaria.
- Rutas privadas y sesiones seguras.
- La autorización debe comprobarse en el servidor y mediante RLS; no confiar únicamente en que la interfaz oculte pantallas. Solo la cuenta propietaria autorizada podrá acceder a los datos.

### 2.2 Dashboard

Mostrar métricas calculadas desde los datos reales:
- Total de prendas activas.
- Distribución por categoría.
- Cantidad de outfits guardados y favoritos.
- Outfits usados recientemente.
- Prendas recientemente agregadas.
- Avisos de outfits que requieren revisión.

No mostrar cifras ficticias ni datos de demostración en producción.

### 2.3 Inventario

Operaciones CRUD para prendas:
- Crear, consultar, editar y archivar.
- Categoría, nombre, marca, color, tonalidad, patrón, nivel de formalidad, temporada opcional, notas y estado.
- Una o varias fotografías según la decisión de diseño.
- Búsqueda, filtros, ordenamiento y paginación.
- Registro de fecha de creación y actualización.
- Identificador UUID inmutable.

Categorías iniciales sugeridas:
- Camisas.
- Pantalones.
- Blazers y chaquetas.
- Zapatos.
- Correas.
- Medias.
- Accesorios.

Las categorías deben poder ampliarse sin cambiar la lógica central.

### 2.4 Outfit Builder

Permitir crear combinaciones completas con:
- Camisa.
- Pantalón.
- Blazer o chaqueta (opcional).
- Zapatos.
- Correa.
- Medias.
- Accesorios.

Funciones:
- Seleccionar y reemplazar prendas.
- Ver una composición visual con las fotografías reales.
- Guardar, editar, duplicar y archivar outfits.
- Administrar el estado del outfit: activo o inactivo.
- Cambiar el estado desde el detalle del outfit o desde el listado.
- Indicar ocasión y nivel de formalidad.
- Marcar como favorito.
- Añadir notas.
- Detectar prendas archivadas o incompatibilidades.
- Mantener la integridad de las relaciones entre prendas y outfits.

#### Estado y revisión de outfits

Cada outfit guardado tendrá un estado administrable por el usuario:
- **Activo:** puede aparecer en recomendaciones, selección y vistas de outfits disponibles, siempre que no tenga una revisión pendiente.
- **Inactivo:** se conserva, pero queda excluido de recomendaciones, selección y listados de combinaciones disponibles. Puede reactivarse en cualquier momento.

El cambio de estado estará disponible tanto desde el detalle como desde el listado de outfits. Los outfits inactivos conservarán sus prendas relacionadas, fotografías, favoritos, notas e historial de uso.

El estado administrativo y la revisión técnica son conceptos independientes:
- `status`: decisión del usuario (`draft`, `active`, `inactive` o `archived`).
- `needs_review`: indicador del sistema (`true`/`false`) para señalar que el outfit requiere revisión debido a cambios en prendas, inventario o reglas.

Un outfit con `needs_review = true` no debe incluirse en recomendaciones ni en combinaciones disponibles hasta que el usuario revise y resuelva la alerta. Esta condición no debe cambiar automáticamente su `status`. Resolver la revisión tampoco debe activar automáticamente un outfit que el usuario haya dejado inactivo.

Archivar es una acción distinta de desactivar: el archivado retira el outfit de la gestión ordinaria, mientras que desactivarlo permite conservarlo y encontrarlo mediante filtros para reactivarlo posteriormente. No eliminar físicamente el outfit ni sus datos históricos por ninguna de estas acciones.

### 2.5 Visualizador

- Presentación tipo flat-lay o tablero de prendas.
- Fondo neutro y distribución consistente.
- Imágenes reales recortadas y escaladas de forma uniforme.
- Diseño adaptable a móvil y escritorio.
- Estados vacíos cuando una prenda no tenga fotografía.
- No generar una imagen genérica como si fuera una fotografía de la prenda real.

Un avatar o maniquí virtual puede considerarse una mejora futura, no un requisito del MVP.

### 2.6 Favoritos e historial

- Guardar y quitar outfits de favoritos.
- Registrar cuándo se utilizó un outfit.
- Consultar historial.
- No borrar el historial al archivar una prenda u outfit.
- Mantener referencias históricas de forma segura cuando una prenda ya no esté activa.

### 2.7 Recomendaciones y evaluación de estilo

Implementar inicialmente un motor determinista y local, sin depender de servicios de IA externos para las reglas básicas.

Componentes sugeridos:
- `CombinationGenerator`
- `ColorHarmonyEvaluator`
- `FormalityEvaluator`
- `AccessoryCoherenceEvaluator`
- `OutfitScorer`
- `OutfitReevaluationService`

Evaluar:
- Armonía de colores.
- Proporciones y contraste.
- Formalidad y contexto.
- Coherencia entre zapatos y correa.
- Compatibilidad de accesorios.
- Completitud del outfit.

Las puntuaciones son orientativas y deben ser explicables. Mostrar los factores que influyeron en el resultado y permitir al usuario ajustar sus preferencias.

El motor debe:
- Generar combinaciones sin duplicados.
- Respetar filtros de ocasión y formalidad.
- No utilizar prendas archivadas.
- Recomendar únicamente outfits con `status = active` y `needs_review = false`.
- Excluir outfits inactivos, archivados o pendientes de revisión de las recomendaciones y de las combinaciones disponibles.
- Detectar outfits afectados por cambios en el inventario.
- Proponer reemplazos, pero no modificar outfits guardados sin aprobación del usuario.

---

## 3. Archivo Excel de referencia del proyecto

El archivo Excel ubicado en la **raíz del repositorio** es exclusivamente una referencia estática para el agente de desarrollo y las herramientas de IA. Su finalidad es ayudar a comprender el inventario actual, los nombres de las prendas, sus atributos y las combinaciones existentes para orientar el diseño y la construcción de Wardrobe Studio.

Reglas obligatorias:
- El agente puede inspeccionar el archivo durante el desarrollo para comprender la información que contiene.
- No crear código de aplicación para leer, parsear, importar, exportar, sincronizar, actualizar ni procesar archivos Excel.
- No incorporar librerías de Excel (por ejemplo, ExcelJS) por este motivo.
- No modificar, mover, renombrar, sobrescribir ni eliminar el archivo de referencia.
- No asumir hojas, columnas o formatos sin inspeccionar el archivo.
- El archivo no es una fuente de datos en tiempo de ejecución y no debe formar parte del flujo de la aplicación desplegada.

Supabase será la fuente oficial y única de datos en tiempo de ejecución. El usuario autorizado creará, consultará y modificará sus prendas y outfits directamente desde Wardrobe Studio.

Ejemplo de estructura del repositorio:

```text
wardrobe-studio/
├── wardrobe-reference.xlsx   # Referencia estática; no forma parte de la aplicación
├── docs/
│   ├── wardrobe-studio-spec.md
│   └── wardrobe-studio-spec-simple-version.md
├── src/
├── supabase/
└── ...
```

El nombre real del archivo debe conservarse tal como exista en el proyecto. No renombrarlo para ajustarlo a este ejemplo.

## 4. Stack tecnológico

- **Framework:** Next.js con App Router.
- **Lenguaje:** TypeScript con `strict`.
- **UI:** React, Tailwind CSS, shadcn/ui y Lucide.
- **Backend gestionado:** Supabase.
- **Base de datos:** PostgreSQL.
- **Autenticación:** Supabase Auth.
- **Archivos:** Supabase Storage privado.
- **Validación:** Zod.
- **Formularios:** React Hook Form.
- **Tablas complejas:** TanStack Table cuando sea necesario.
- **Pruebas unitarias:** Vitest.
- **Pruebas E2E:** Playwright.
- **Control de versiones:** Git y GitHub.
- **CI:** GitHub Actions.
- **Despliegue:** Vercel.

Verificar la documentación oficial y las versiones estables compatibles al iniciar. No asumir nombres de claves o APIs de versiones anteriores.

### Criterios de arquitectura

- Server Components por defecto.
- Client Components solo cuando la interacción lo requiera.
- Acceso a datos y autorización implementados en servidor.
- RLS activa desde el inicio.
- Separación de presentación, lógica de aplicación y acceso a datos.
- Arquitectura modular por funcionalidades.
- No utilizar microservicios ni Kubernetes para el MVP.

### Alcance de identidad y despliegue

- La aplicación será cloud-first y estará desplegada en Vercel; Supabase alojará PostgreSQL, Auth y Storage.
- La aplicación estará destinada a una única cuenta propietaria; no implementar funcionalidades multiusuario.
- Implementar inicio y cierre de sesión, recuperación de contraseña y gestión básica del perfil mediante Supabase Auth. No habilitar registro público.
- Usar Supabase Auth con email/password como mecanismo estándar. El correo será el identificador de autenticación; el nombre visible del perfil no sustituye la credencial.
- Mantener `user_id` en las entidades que contengan datos personales y aplicar RLS para restringir cada operación a la cuenta propietaria autenticada. Esta estructura mantiene una separación explícita y segura, aunque la aplicación tenga un único usuario.
- Las funciones privilegiadas y la clave `service_role` solo se ejecutan en servidor y nunca se exponen al navegador.
- La aplicación debe poder abrirse desde distintos dispositivos mediante internet, con sesión segura y cierre de sesión.
- No implementar organizaciones, equipos ni roles administrativos complejos salvo que se definan expresamente como una necesidad futura.

## 5. Seguridad y almacenamiento

### 5.1 Supabase y RLS

- Todas las tablas con datos de usuario deben tener `user_id` o una relación inequívoca con el propietario.
- Las políticas RLS deben impedir que un usuario lea, modifique o elimine datos pertenecientes a otro usuario.
- Las operaciones críticas deben comprobar autorización en servidor.
- Las relaciones entre outfits y prendas deben impedir referencias a prendas que pertenezcan a otro usuario.
- Probar que el acceso anónimo y cualquier identidad distinta de la cuenta propietaria estén bloqueados. Puede utilizarse una cuenta de prueba para verificar la denegación.
- No desactivar RLS para resolver errores de desarrollo.
### 5.2 Storage

- Bucket privado `garment-images`.
- Organizar archivos por ID de usuario.
- Guardar `image_path` en la base de datos, no URLs públicas permanentes.
- Utilizar URLs firmadas o mecanismos seguros de acceso.
- Validar tipo, tamaño y propietario al subir, consultar o eliminar imágenes.
- Aplicar políticas de Storage coherentes con RLS.

### 5.3 Secretos

- Usar `.env.local` para desarrollo y variables seguras en Vercel para producción.
- Incluir `.env.example` sin secretos.
- Nunca subir credenciales al repositorio.
- La clave `service_role` solo puede utilizarse en servidor y nunca debe llevar prefijo `NEXT_PUBLIC_`.
- Verificar las claves vigentes de Supabase (por ejemplo, publishable/anon según la versión y configuración del proyecto).

---

## 6. Modelo de datos inicial

El esquema es una propuesta inicial que debe revisarse antes de crear migraciones definitivas.

### `profiles`
- `id` (UUID, FK a Supabase Auth).
- `display_name`.
- `created_at`.
- `updated_at`.

### `categories`
- `id`.
- `name`.
- `slug`.
- `sort_order`.
- Definir si las categorías serán globales, personalizables o una combinación.

### `colors`
- `id`.
- `name`.
- `hex`.
- `family`.

### `garments`
- `id` (UUID estable).
- `user_id` (FK al usuario propietario del registro).
- `category_id`.
- `name`.
- `brand` nullable.
- `color_id` nullable.
- `pattern` nullable.
- `formality` nullable.
- `image_path` nullable.
- `notes` nullable.
- `is_active`.
- `created_at`.
- `updated_at`.

### `outfits`
- `id` (UUID estable).
- `user_id` (FK al usuario propietario del registro).
- `name`.
- `description`.
- `occasion`.
- `status` (enum o texto validado: `draft`, `active`, `inactive`, `archived`).
- `needs_review` (boolean, por defecto `false`): alerta técnica independiente del estado elegido por el usuario.
- `review_reason` (nullable, recomendado): explicación de por qué requiere revisión.
- `reviewed_at` (nullable): fecha de resolución de la revisión, si se necesita trazabilidad.
- `created_at`.
- `updated_at`.

### `outfit_items`
- `id`.
- `outfit_id`.
- `garment_id`.
- `position`.
- `sort_order`.

### `favorites`
- `user_id` (FK al usuario propietario del registro).
- `outfit_id`.
- `created_at`.
- Restricción única para evitar favoritos duplicados.

### `outfit_wear_logs`
- `id`.
- `user_id`.
- `outfit_id`.
- `worn_at`.
- `notes`.

Revisar cuidadosamente:
- Foreign keys.
- Restricciones `UNIQUE`.
- Índices.
- `ON DELETE`.
- Integridad entre usuarios.
- Archivado frente a borrado físico.
- Cómo preservar referencias históricas cuando una prenda se archiva.
- Posibilidad de múltiples colores o fotografías por prenda.

---

## 7. Estructura de carpetas propuesta

```text
wardrobe-studio/
├── docs/
│   └── wardrobe-studio-spec.md
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── inventory/
│   │   ├── outfit-builder/
│   │   ├── recommendations/
│   │   ├── favorites/
│   │   └── history/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── validations/
│   │   └── utils/
│   ├── types/
│   └── config/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── tests/
├── .env.example
├── .gitignore
└── README.md
```

La estructura puede evolucionar según las convenciones de Next.js y las necesidades reales. Evitar crear carpetas vacías o abstracciones sin uso.

---

## 8. Diseño y experiencia de usuario

- Interfaz moderna, limpia y profesional.
- Priorizar la visualización de fotografías de prendas.
- Navegación clara entre Dashboard, Inventario, Crear outfit, Favoritos e Historial.
- En el listado de outfits, mostrar el estado y permitir filtrar por activos, inactivos, archivados y pendientes de revisión.
- Ofrecer una acción clara para activar o desactivar un outfit desde el listado y desde su detalle, con actualización visible del estado.
- Diferenciar visualmente un outfit inactivo de uno que requiere revisión; no representar ambos casos como si fueran el mismo estado.
- Sidebar adaptable y navegación móvil.
- Formularios consistentes y accesibles.
- Estados de carga, vacío, error y éxito.
- Confirmación para acciones destructivas.
- Vista previa clara de outfits.
- Accesibilidad mediante teclado, etiquetas y contraste adecuados.

---

## 9. Etapas de desarrollo

Trabajar una etapa a la vez. No avanzar si existen errores críticos o criterios de aceptación pendientes.

### Etapa 0 — Preparación

- Crear repositorio GitHub.
- Preparar entorno local.
- Instalar Node.js LTS, Git y editor.
- Crear proyecto Supabase y cuenta Vercel.
- Configurar Supabase Auth para la autenticación de la única cuenta propietaria. Deshabilitar el registro público.
- Configurar los dominios y URLs permitidas para el despliegue cloud.
- Mantener el archivo Excel de referencia en la raíz del repositorio.
- No modificar, mover ni renombrar el Excel de referencia.

**Validación manual:** confirmar que el archivo Excel está en la raíz, que el agente puede inspeccionarlo como referencia y que no forma parte de la aplicación ni del despliegue.

### Etapa 1 — Setup

- Crear Next.js App Router con TypeScript strict.
- Configurar Tailwind, shadcn/ui y ESLint.
- Crear estructura modular.
- Configurar aliases y scripts.
- Añadir README y `.env.example`.

**Aceptación:** proyecto ejecuta localmente y pasan lint y typecheck.

### Etapa 2 — Supabase y seguridad

- Crear clientes Supabase server/browser.
- Crear migraciones.
- Implementar esquema inicial.
- Configurar Supabase Auth para inicio de sesión, recuperación de contraseña, sesiones y rutas privadas de la cuenta propietaria. No habilitar registro público.
- Configurar el perfil y RLS para que únicamente la cuenta propietaria autenticada pueda acceder a sus registros.
- Configurar bucket privado y políticas de Storage para aislar las fotografías por usuario.
- Generar tipos de base de datos.
- Probar que el acceso anónimo y cualquier cuenta distinta de la propietaria sean rechazados.

**Aceptación:** la cuenta propietaria puede acceder a sus datos y archivos; el acceso anónimo y el de cualquier otra identidad está bloqueado.

### Etapa 3 — UI base

- Layout, navegación y responsive.
- Dashboard.
- Pantallas base de inventario, outfit builder, favoritos e historial.
- Estados vacíos, carga y error.

**Aceptación:** navegación funcional con datos de prueba claramente identificados.

### Etapa 4 — Inventario

- CRUD de prendas.
- Formularios y validación.
- Categorías, colores, filtros y búsqueda.
- Carga y visualización de fotografías.
- Archivado seguro.

**Aceptación:** CRUD, permisos y almacenamiento probados.

### Etapa 5 — Outfit Builder

- Selección de prendas por categoría.
- Composición visual con imágenes reales.
- Guardar, editar, duplicar y archivar.
- Activar y desactivar outfits desde el listado y el detalle.
- Mostrar y filtrar el estado de los outfits.
- Favoritos y ocasión.
- Relaciones seguras entre prendas y outfits.

**Aceptación:** outfits persistentes y correctamente asociados a prendas del mismo usuario.

### Etapa 6 — Reevaluación de outfits

- Identificar outfits afectados por cambios en prendas.
- Marcar outfits que necesitan revisión.
- Proponer reemplazos.
- Explicar las razones.
- Exigir aprobación para guardar cambios.
- Preservar historial.

**Aceptación:** ningún outfit guardado o histórico se altera automáticamente sin aprobación.

### Etapa 7 — Motor de recomendaciones

- Generador de combinaciones.
- Evaluadores de armonía, formalidad y accesorios.
- Puntuación explicable.
- Filtros y prevención de duplicados.
- Pruebas unitarias.

**Aceptación:** recomendaciones reproducibles, justificadas y basadas solo en prendas activas y disponibles.

### Etapa 8 — QA y seguridad

- Vitest para lógica.
- Pruebas de integración para servicios y base de datos.
- Playwright para flujos principales.
- Verificar RLS y Storage.
- Verificar responsive y accesibilidad.
- Revisar dependencias y secretos.

**Aceptación:** lint, typecheck y pruebas pasan; no hay fallos críticos de aislamiento o integridad.

### Etapa 9 — Deployment y portafolio

- Conectar GitHub con Vercel.
- Configurar variables de producción.
- Configurar URLs y callbacks de Auth.
- Desplegar y verificar.
- Documentar arquitectura, modelo ER, decisiones técnicas y capturas.
- Describir retos y soluciones para el portafolio.

**Aceptación:** aplicación desplegada y flujos críticos verificados en producción.

---

## 10. Protocolo obligatorio para agentes de IA de desarrollo

El agente debe actuar como **Senior Full Stack Engineer y Software Architect**.

### Antes de programar

1. Leer este documento completo.
2. Inspeccionar el repositorio y el estado de Git.
3. Revisar el Excel de referencia ubicado en la raíz únicamente para comprender el guardarropa; no integrarlo en la aplicación ni modificarlo.
4. Identificar la etapa solicitada.
5. Presentar plan, archivos que cambiará, dependencias y riesgos.
6. Esperar autorización cuando el cambio exceda el alcance indicado o implique una decisión irreversible.

### Durante el desarrollo

- Implementar una etapa a la vez.
- Respetar la arquitectura y las reglas de seguridad.
- No inventar credenciales, datos ni resultados de pruebas.
- No sobrescribir cambios existentes sin autorización.
- No desactivar RLS.
- No usar `any` para evitar el tipado sin justificación.
- No añadir dependencias innecesarias.
- No crear abstracciones prematuras.
- Mantener los UUID estables.
- No alterar outfits existentes sin aprobación.
- Actualizar documentación y pruebas.

### Al finalizar cada tarea

Informar:
1. Resumen de lo implementado.
2. Archivos creados o modificados.
3. Decisiones técnicas.
4. Comandos ejecutados.
5. Resultados reales de lint, typecheck y tests.
6. Acciones manuales pendientes.
7. Riesgos o limitaciones.
8. Criterios de aceptación cumplidos y pendientes.

No afirmar que una prueba pasó si no se ejecutó.

### Manejo de errores

- Reproducir el error.
- Identificar causa raíz.
- Explicar impacto.
- Aplicar la solución mínima.
- Ejecutar de nuevo las pruebas relevantes.
- Documentar cualquier limitación restante.

### Git

- Trabajar en ramas cuando sea apropiado.
- Commits pequeños y descriptivos.
- No incluir `.env`, secretos ni archivos temporales.
- No hacer push ni despliegues sin autorización explícita del usuario.

---

## 11. Prompt maestro para iniciar cada etapa

Usar este prompt junto con el documento:

> Actúa como Senior Full Stack Engineer y Software Architect. Lee completamente `docs/wardrobe-studio-spec.md` y considera sus reglas como fuente principal de requisitos.
>
> Inspecciona el repositorio antes de modificar archivos. Indica en qué etapa estamos, qué existe, qué falta y si hay desviaciones respecto a la especificación.
>
> Trabaja exclusivamente en la etapa que te indique. Antes de programar, presenta un plan concreto con archivos afectados, dependencias, riesgos y criterios de aceptación. No realices cambios hasta que apruebe el plan.
>
> Respeta TypeScript strict, la arquitectura modular y el alcance de aplicación web cloud privada de un único usuario autorizado. Usa Supabase Auth, RLS, autorización en servidor y Storage privado. Solo la cuenta propietaria puede acceder a sus datos y archivos. No implementes registro público ni funciones multiusuario. Nunca desactives RLS ni expongas secretos.
>
> El archivo Excel ubicado en la raíz del proyecto es únicamente una referencia estática para comprender el guardarropa y orientar el desarrollo. No implementes lectura, importación, exportación, sincronización ni procesamiento de Excel en la aplicación. No modifiques, muevas, renombres ni sobrescribas ese archivo. Supabase es la única fuente oficial de datos en tiempo de ejecución.
>
> No alteres outfits guardados sin aprobación. Cuando un cambio en el inventario afecte una combinación, márcala para revisión y presenta propuestas de reemplazo que requieran aprobación.
>
> Implementa solo lo aprobado. Ejecuta las pruebas disponibles y reporta resultados reales. Actualiza la documentación. No avances a la siguiente etapa hasta cerrar la actual.

---

## 12. Decisión de producto: aplicación cloud personal de un único usuario

Esta decisión está aprobada y no debe tratarse como pendiente:
- Wardrobe Studio será una aplicación web cloud privada para una única cuenta propietaria.
- Solo el usuario propietario autorizado podrá iniciar sesión y gestionar su guardarropa.
- El perfil, las prendas, outfits, fotografías, favoritos e historial pertenecerán a la única cuenta propietaria.
- La autenticación utilizará Supabase Auth con email y contraseña para la única cuenta autorizada.
- Supabase alojará la base de datos, autenticación y fotografías; Vercel alojará la aplicación web.
- Las entidades personales incluirán `user_id` o una relación equivalente y estarán protegidas mediante políticas RLS que permitan acceso únicamente a la cuenta propietaria.
- El acceso a Storage también estará restringido a la cuenta propietaria.
- Antes del despliegue se probará que usuarios anónimos y cualquier identidad distinta de la propietaria no puedan acceder a los datos ni archivos.

No implementar organizaciones, equipos ni roles administrativos complejos en esta etapa. Cualquier ampliación de ese tipo requerirá una decisión explícita y una revisión de permisos y modelo de datos.

## 13. Decisiones pendientes que no debe inventar el agente

Antes de implementar la funcionalidad correspondiente, presentar opciones y solicitar decisión cuando sea necesario:
- Si una prenda puede tener varios colores o varias imágenes.
- Categorías globales o personalizadas.
- Campos exactos y vocabulario controlado para formalidad y ocasión.

No bloquear el setup inicial por decisiones que todavía no sean necesarias. Registrar las decisiones en documentación cuando se tomen.

---

## 14. Definición de éxito del MVP

Wardrobe Studio se considera listo para su primera versión cuando:

- El usuario propietario puede iniciar y cerrar sesión de forma segura; no existe registro público.
- El usuario propietario puede crear y administrar sus prendas con fotografías reales.
- El usuario propietario puede construir, guardar y visualizar sus outfits.
- El usuario propietario puede marcar sus favoritos y consultar su historial.
- Los outfits afectados se marcan para revisión y reciben propuestas de reemplazo cuando sea posible, siempre sujetas a aprobación.
- El estado activo/inactivo es administrable por el usuario y se mantiene separado del indicador técnico `needs_review`.
- RLS y Storage protegen los datos y archivos de la cuenta propietaria y bloquean el acceso anónimo y de cualquier otra identidad.
- La aplicación funciona en móvil y escritorio.
- Las pruebas principales pasan y el proyecto está documentado y desplegado.

**Regla final:** priorizar integridad de datos, seguridad, claridad y mantenibilidad antes que añadir funcionalidades visuales o complejidad innecesaria.
