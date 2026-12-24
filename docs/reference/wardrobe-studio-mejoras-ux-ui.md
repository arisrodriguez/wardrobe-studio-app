# Plan de mejoras — Wardrobe Studio

Fecha: 2026-12-21  
Alcance: revisión UX/UI + ingeniería frontend (sin cambios aplicados).  
Base analizada: `app/` (rutas, componentes, contextos, datos, estilos), `e2e/wardrobe.spec.ts`, `next.config.ts`, `package.json`.

## Objetivo
Documento de trabajo para implementar mejoras de experiencia de usuario, accesibilidad, consistencia funcional y mantenibilidad.

## Prioridad sugerida
- **P0 (crítico):** flujo roto o pérdida de datos/expectativa del usuario.
- **P1 (alto):** fricción UX importante, accesibilidad, consistencia.
- **P2 (medio):** mantenibilidad, calidad, escalabilidad.
- **P3 (bajo):** pulido visual y optimizaciones.

---

## P0 — Flujos críticos

### 1) Builder no guarda combinaciones reales
- **Problema:** el CTA “Guardar combinación” no crea un outfit persistido; solo muestra un toast de sesión.
- **Evidencia:** `app/builder/page.tsx`
  - `saved` es estado local (`useState(false)`).
  - `onClick={() => setSaved(true)}` en “Guardar combinación”.
  - Mensaje: `t("savedSession")` (“Combinación guardada en esta sesión”).
  - No hay llamada a contexto/API para crear outfit.
  - `occasion` y `formality` usan `defaultValue` (no controlados) y no se incluyen en ningún guardado.
  - `reset` solo limpia nombre/toast local.
- **Impacto UX:** el usuario cree que creó una combinación reutilizable, pero no aparece en Outfits/Favoritos/Resumen.
- **Ajuste recomendado:**
  - Agregar `addOutfit` en `app/components/WardrobeContext.tsx` (similar a `addGarment`), con ID, estado por defecto y validación.
  - Convertir Builder en formulario controlado (nombre, ocasión, formalidad, prendas seleccionadas).
  - Validar antes de guardar: nombre opcional con fallback, prendas requeridas mínimas, evitar duplicados accidentales si aplica.
  - Al guardar: persistir en contexto/localStorage, mostrar confirmación real y ofrecer acción “Ver combinación”/navegar a `/outfits`.
  - Definir si “Guardar” crea outfit en borrador/activo/recomendado.
- **Criterio de aceptación:**
  - Crear combinación desde Builder la muestra en `/outfits` y en el conteo de Resumen.
  - Recargar la página mantiene la combinación.
  - Los campos ocasión/formalidad guardados se reflejan en la tarjeta.

### 2) Persistencia inconsistente de preferencias del usuario
- **Problema:** parte del estado se persiste y parte no.
- **Evidencia:**
  - Persistido: armario/outfits en `localStorage` (`app/components/WardrobeContext.tsx`, key `wardrobe-studio-data-v1`).
  - Persistido: perfumes en IndexedDB (`app/data/perfume-storage.ts`).
  - No persistido: idioma (`app/components/LanguageContext.tsx`, siempre inicia en `es`).
  - No persistido: favoritos (`app/components/FavoritesContext.tsx`, arrays en memoria).
- **Impacto UX:** al recargar se pierde idioma y favoritos; la app se siente “inestable”.
- **Ajuste recomendado:**
  - Persistir idioma (`localStorage`, p. ej. `wardrobe-studio-language`) con carga segura post-hidratación.
  - Persistir favoritos (localStorage/IndexedDB) con versión de esquema.
  - Validar datos cargados (shape) como ya se hace con wardrobe.
  - Considerar migración/namespace común para claves de almacenamiento.
- **Criterio de aceptación:**
  - Idioma y favoritos sobreviven recarga y nueva sesión.
  - Datos corruptos no rompen la UI; se recupera con estado seguro y aviso discreto.

---

## P1 — UX/UI y accesibilidad

### 3) Estados de carga y feedback
- **Problema:** hay cargas asíncronas (perfumes) con feedback mínimo y valores placeholder.
- **Evidencia:** `app/page.tsx` muestra `—` mientras carga perfumes; favoritos/perfumes muestran “Cargando…” en secciones.
- **Ajuste recomendado:**
  - Añadir skeletons consistentes para tarjetas/stats.
  - Evitar saltos de layout (reservar altura).
  - Unificar patrón de estados: loading, vacío, error, éxito.
  - Mostrar CTA útil en errores de storage (reintentar / revisar permisos del navegador).

### 4) Accesibilidad de modales y menús
- **Problema:** los diálogos y el menú móvil no cubren comportamiento completo de accesibilidad.
- **Evidencia:**
  - Modales cierran con `onMouseDown` en backdrop: `app/wardrobe/page.tsx`, `app/outfits/page.tsx`, `app/perfumes/page.tsx`, `app/components/ConfirmDialog.tsx`.
  - No se observa manejo de `Escape`, focus trap, ni restauración de foco al cerrar.
  - Menú móvil (`AppShell`) controla apertura por estado, pero falta gestión de foco/cierre por teclado.
  - `details` de usuario depende de comportamiento nativo; revisar foco visible y cierre.
- **Ajuste recomendado:**
  - Implementar patrón de dialog accesible: `role="dialog"`/`alertdialog`, `aria-modal`, foco inicial, trap, `Esc`, click fuera por `click` consciente, restaurar foco al trigger.
  - Bloquear scroll de fondo cuando haya modal abierto.
  - Asegurar etiquetas accesibles en todos los controles icon-only.
  - Añadir `:focus-visible` consistente para botones, links, inputs y chips.

### 5) Legibilidad y targets táctiles
- **Problema:** hay textos y controles muy pequeños.
- **Evidencia:** `app/globals.css` contiene múltiples tamaños de 8–11px (`.preview-type-label`, `.all-combination-meta`, `.outfit-detail-panel li/small`, tags/meta, etc.).
- **Ajuste recomendado:**
  - Subir texto secundario a mínimo práctico (12px donde sea posible; evitar 8–9px para contenido clave).
  - Garantizar targets táctiles de ~44x44px en acciones icon-only (editar, borrar, favorito, cerrar).
  - Revisar contraste en textos grises sobre fondos claros (`--muted`, etiquetas, badges).
  - Mejorar jerarquía visual en tarjetas: nombre > atributos > acciones.

### 6) Navegación y comprensión de la IA/información
- **Problema:** algunas etiquetas pueden confundir.
- **Evidencia:** “Outfits” muestra “Combinaciones recomendadas” en Resumen; Builder se llama “Crear combinación” pero no persiste.
- **Ajuste recomendado:**
  - Alinear copy con comportamiento real (o cambiar comportamiento).
  - Diferenciar claramente “Recomendadas”, “Mis combinaciones”, “Borradores”.
  - Añadir estado vacío con CTA contextual en Builder/Outfits cuando no haya datos.

### 7) Manejo de imágenes de perfumes
- **Problema:** se usan object URLs y `next/image` con `unoptimized`; hay riesgo de fugas si no se revocan en todos los caminos.
- **Evidencia:** `app/perfumes/page.tsx` y `app/favorites/page.tsx` crean/revocan object URLs manualmente.
- **Ajuste recomendado:**
  - Centralizar hook/utilidad para lifecycle de object URLs.
  - Revisar revocación en reemplazo/eliminación/cambio de ruta/error.
  - Considerar placeholders/blur y tamaño de imagen consistente.
  - Evaluar si imágenes de usuario deben almacenarse como Blob (actual) con límites claros y compresión opcional.

---

## P2 — Arquitectura y mantenibilidad

### 8) Duplicación de lógica de dominio/UI
- **Problema:** lógica repetida en varias páginas.
- **Evidencia:**
  - Normalización de búsqueda repetida (`normalize`) en Wardrobe/All Combinations/Perfumes.
  - Resolución de prendas por ID y render de preview repetido en Home/Outfits/All Combinations/Favorites.
  - Patrones de acción editar/eliminar/favorito repetidos.
- **Ajuste recomendado:**
  - Extraer helpers: `normalizeText`, `getGarmentById`, `getOutfitPreviewItems`.
  - Crear componentes compartidos: `GarmentCard`, `OutfitPreview`, `FavoriteButton`, `EntityActions`, `EmptyState`, `SectionHeading`.
  - Extraer hooks: `useModal`, `useObjectUrl`, `usePersistentState`.

### 9) Modelo de datos y tipado
- **Problema:** mezcla de datos canónicos en inglés con notas/copy en español y traducciones por mapas de strings.
- **Evidencia:**
  - `app/data/mock-wardrobe.ts` contiene notas como “Camisa negra vigente / Nueva incorporación”.
  - `app/data/translations.ts` mapea textos completos (`garmentNotes`, `outfitNotes`, etc.).
- **Ajuste recomendado:**
  - Definir modelo canónico con claves estables (IDs/enums) y separar copy por idioma.
  - Evitar traducir por coincidencia de string literal cuando sea posible.
  - Tipar claves de traducción para prevenir claves huérfanas.
  - Versionar esquema de storage y añadir migraciones explícitas.

### 10) Consistencia de estado y dominio
- **Problema:** hay campos/modelos con semántica poco usada o inconsistente.
- **Evidencia:** `Outfit.favorite` existe en datos pero favoritos se manejan en `FavoritesContext` por IDs; `status` tiene valores no usados de igual forma en todos los flujos.
- **Ajuste recomendado:**
  - Definir fuente de verdad única para favoritos.
  - Revisar si `favorite` en Outfit debe eliminarse o sincronizarse.
  - Documentar reglas de negocio: qué es recomendado vs activo vs borrador.

### 11) Estructura CSS
- **Problema:** `app/globals.css` es grande y monolítico (clases globales para toda la app).
- **Ajuste recomendado:**
  - Organizar por bloques (tokens, layout, componentes, utilidades, responsive) o migrar gradualmente a CSS Modules por componente.
  - Eliminar clases no usadas y normalizar naming.
  - Definir escala tipográfica/espaciado reusable (tokens).

---

## P2 — Calidad, pruebas y configuración

### 12) Cobertura E2E insuficiente para riesgos actuales
- **Evidencia:** `e2e/wardrobe.spec.ts` cubre rutas, CRUD básico de prenda y flujo amplio de perfumes.
- **Casos faltantes recomendados:**
  - Builder: guardar combinación y verificar en `/outfits`, `/`, recarga.
  - Persistencia de idioma tras recarga.
  - Persistencia de favoritos (prenda/outfit/perfume) tras recarga.
  - Eliminación de prenda usada por outfit (verificar comportamiento esperado).
  - Accesibilidad básica: cerrar modal con `Escape`, foco al abrir/cerrar, navegación por teclado.
  - Errores de storage (mock IndexedDB/localStorage fallando) con mensaje visible.
  - Vista móvil (menú, overlay, scroll, targets).

### 13) Configuración de Next/Tailwind a revisar
- **Evidencia:** `next.config.ts` habilita `experimental.agentFeedback`, `cacheComponents`, `partialPrefetching` y regla Turbopack para `*.css` con `@tailwindcss/turbopack`.
- **Ajuste recomendado:**
  - Confirmar que la configuración de Tailwind/Turbopack sea la recomendada para la versión usada de Next 16/Tailwind 4.
  - Eliminar config experimental no necesaria en producción.
  - Ejecutar `npm run lint`, `npm run build` y `npm run test:e2e` tras cambios de config.

### 14) Rendimiento
- **Riesgo:** `/all-combinations` renderiza muchas tarjetas con SVGs y filtros cliente-side.
- **Ajuste recomendado:**
  - Medir con React Profiler/Lighthouse.
  - Paginar ya existente (bien) pero considerar memoización, virtualización si crece, o dividir carga.
  - Reducir trabajo de filtrado por render (precalcular textos buscables).
  - Revisar costo de imágenes/DOM en móvil.

---

## P3 — Pulido de producto

### 15) Mejoras de UX adicionales
- Confirmación visual al guardar/cambiar idioma (sutil).
- Opción de deshacer al eliminar (toast con undo) donde sea viable.
- Búsqueda con debounce y resaltado opcional de coincidencias.
- Filtros persistentes por página (opcional).
- Indicador de “sin capa”/atributos con mejor contraste y tamaño.
- Mejor empty state para Builder cuando faltan prendas base.
- En Overview, enlazar stats a secciones correspondientes (ya hay algunos links; completar consistencia).

### 16) Contenido y localización
- Revisar textos mezclados ES/EN en datos internos.
- Centralizar copy y evitar literales dispersos.
- Añadir formato consistente para unidades/tallas/concentraciones.
- Definir estrategia para nombres propios de perfumes/prendas (no traducir) vs. etiquetas UI (traducir).

---

## Checklist de implementación (sugerido)

### Fase 1 — Corregir confianza del usuario
- [ ] Implementar guardado real en Builder (`addOutfit` + formulario controlado).
- [ ] Persistir idioma.
- [ ] Persistir favoritos.
- [ ] Añadir/ajustar tests E2E para estos flujos.

### Fase 2 — Accesibilidad y UX base
- [ ] Mejorar modales (focus trap, Esc, restore focus, scroll lock).
- [ ] Mejorar navegación móvil/menú teclado.
- [ ] Ajustar tamaños tipográficos y targets táctiles.
- [ ] Unificar estados loading/empty/error.

### Fase 3 — Refactor mantenible
- [ ] Extraer componentes/hooks compartidos.
- [ ] Limpiar modelo de datos y traducciones.
- [ ] Revisar fuente de verdad de favoritos/estados.
- [ ] Organizar CSS.

### Fase 4 — Performance y hardening
- [ ] Revisar config Next/Tailwind.
- [ ] Medir rendimiento en `/all-combinations` y `/perfumes`.
- [ ] Ampliar suite E2E y agregar chequeos de accesibilidad.

---

## Notas técnicas rápidas (referencias)
- Layout/shell: `app/components/AppShell.tsx`, `app/layout.tsx`
- Estado global: `app/components/LanguageContext.tsx`, `app/components/WardrobeContext.tsx`, `app/components/FavoritesContext.tsx`
- Páginas principales: `app/page.tsx`, `app/wardrobe/page.tsx`, `app/outfits/page.tsx`, `app/builder/page.tsx`, `app/perfumes/page.tsx`, `app/favorites/page.tsx`, `app/all-combinations/page.tsx`
- Datos: `app/data/mock-wardrobe.ts`, `app/data/all-combinations.ts`, `app/data/translations.ts`, `app/data/perfume-storage.ts`
- Estilos: `app/globals.css`
- Tests: `e2e/wardrobe.spec.ts`
- Config: `next.config.ts`, `package.json`
