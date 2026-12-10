# Wardrobe Studio 2.0 — Plan de autenticación y datos multiusuario

## Propósito

Este documento define un camino de implementación para convertir Wardrobe Studio de una aplicación local de un solo usuario en una aplicación con inicio de sesión, datos privados por cuenta y persistencia centralizada en Supabase.

Es un plan de desarrollo, no una descripción de funciones ya implementadas. La interfaz actual debe mantenerse y migrarse por etapas, evitando una reescritura completa.

## Resultado esperado

Al completar la versión 2.0:

- Cada persona puede registrarse, iniciar y cerrar sesión, y recuperar el acceso a su cuenta.
- Las prendas, combinaciones propias y favoritas pertenecen a una cuenta y se conservan entre dispositivos.
- Cada usuario puede crear, consultar, editar y eliminar sus propios datos.
- La base de datos bloquea el acceso a los datos de otras cuentas, aunque alguien intente llamar a la API directamente.
- Las 12 mejores combinaciones siguen editables.
- Las 360 combinaciones de referencia siguen identificadas como referencia de solo lectura, salvo que se decida convertirlas en plantillas personalizables.
- La aplicación presenta estados de carga y errores comprensibles, y funciona en móvil y escritorio.

## Situación actual del proyecto

- La app usa Next.js 16.5, React y TypeScript, con App Router bajo `app/`.
- [WardrobeContext.tsx](../../app/components/WardrobeContext.tsx) inicia con datos estáticos y guarda prendas y combinaciones recomendadas en `localStorage` del navegador actual.
- [FavoritesContext.tsx](../../app/components/FavoritesContext.tsx) mantiene los favoritos solo en memoria; actualmente no se guardan al recargar la página.
- [AppShell.tsx](../../app/components/AppShell.tsx) agrupa los proveedores de idioma, armario y favoritos alrededor de las pantallas.
- [mock-wardrobe.ts](../../app/data/mock-wardrobe.ts) contiene los datos iniciales del armario y las 12 mejores combinaciones.
- [all-combinations.ts](../../app/data/all-combinations.ts) construye las 360 combinaciones a partir del workbook local y de identificadores de prendas conocidos por el proyecto.
- Las combinaciones de referencia están asociadas al armario de origen; no deben copiarse a todos los usuarios como si describieran sus prendas.

## Decisiones que se deben cerrar antes de implementar

Decisiones recomendadas para comenzar:

1. **Acceso privado:** exigir inicio de sesión para el armario, favoritos y combinaciones. No exponer datos personales a visitantes sin autenticar.
2. **Método de acceso:** empezar con correo electrónico y contraseña con confirmación de correo y recuperación de contraseña. El acceso con Google u otros proveedores puede añadirse después.
3. **Cuenta actual:** importar a una cuenta inicial los datos reales que hoy pertenecen al armario del proyecto. No sembrarlos en cada nueva cuenta.
4. **Cuentas nuevas:** empezar con un armario vacío y permitir que cada usuario agregue sus prendas; una plantilla inicial opcional puede añadirse más adelante.
5. **360 combinaciones del workbook:** conservarlas como referencias privadas de la cuenta inicial o transformarlas en plantillas genéricas que se adapten al armario de cada usuario. Para la primera migración, se recomienda conservarlas como referencias de solo lectura de la cuenta inicial.
6. **Borrado de prendas:** preservar el comportamiento actual: eliminar las asociaciones de la prenda con las combinaciones, pero no borrar esas combinaciones automáticamente.
7. **Fotos de prendas:** no son necesarias para el primer corte, que usa ilustraciones. Si se incorporan después, almacenar los archivos en un bucket privado de Supabase Storage.
8. **Cuenta y privacidad:** decidir si la persona podrá eliminar su cuenta y todos sus datos desde la app. Se recomienda incluirlo en los criterios de privacidad antes del lanzamiento público.

## Modelo de datos propuesto

Usar UUIDs generados por PostgreSQL para los registros nuevos. Cada tabla que contenga información privada debe tener un `user_id` (o `owner_id`) que referencia `auth.users.id`, más `created_at` y `updated_at`.

### Tablas principales

| Tabla | Propósito | Campos principales sugeridos |
| --- | --- | --- |
| `profiles` (opcional) | Preferencias de la cuenta, no credenciales | `user_id`, `display_name`, `locale`, marcas de tiempo |
| `garments` | Prendas privadas del usuario | `id`, `user_id`, `name`, `category`, `item_type`, `color`, `tone`, `brand`, `quantity`, `status`, `notes`, marcas de tiempo |
| `outfits` | Combinaciones propias, incluidas las 12 recomendadas | `id`, `user_id`, `name`, `occasion`, `formality`, `status`, `source`, `socks_recommendation`, `notes`, marcas de tiempo |
| `outfit_items` | Relación entre una combinación propia y sus prendas | `outfit_id`, `garment_id`, `user_id`, `role`, `position` |
| `reference_combinations` | Combinaciones fijas derivadas del workbook, si se guardan por usuario | `id`, `user_id`, `source_key`, `style`, `sleeves`, `socks_recommendation` |
| `reference_combination_items` | Prendas relacionadas con una combinación de referencia | `reference_combination_id`, `garment_id`, `user_id`, `role`, `position` |
| `favorite_garments` | Prendas favoritas | `user_id`, `garment_id`, `created_at` |
| `favorite_outfits` | Combinaciones propias favoritas | `user_id`, `outfit_id`, `created_at` |
| `favorite_references` (opcional) | Favoritos de las 360 referencias | `user_id`, `reference_combination_id`, `created_at` |

`outfit_items.role` debe diferenciar prendas necesarias y opcionales; `position` conserva el orden de visualización. Para las combinaciones de referencia, usar una tabla separada ofrece una protección más clara contra su edición accidental. Si se opta por mantenerlas en `outfits`, su condición de solo lectura debe aplicarse también en las políticas de base de datos, no solo ocultando botones.

Las relaciones deben impedir que un usuario conecte una prenda propia a una combinación de otra cuenta. Se recomienda usar claves foráneas y restricciones que garanticen el mismo propietario en ambos lados. Crear índices sobre `user_id` y sobre las claves usadas para buscar relaciones y favoritos.

No es obligatorio crear `profiles` para usar Supabase Auth. Añadirla solo cuando se necesiten campos de perfil o preferencias sincronizadas entre dispositivos. No guardar contraseñas propias en tablas de la aplicación.

## Fases de desarrollo

### Fase 0 — Cerrar alcance y respaldar los datos actuales

1. Acordar las decisiones de la sección anterior, especialmente el destino de las 360 combinaciones.
2. Hacer una copia de respaldo de los datos actuales de `localStorage` y conservar intacto el Excel original.
3. Registrar los formatos actuales de prendas, combinaciones, estados, favoritos y nombres de identificadores.
4. Crear una lista de aceptación funcional y de seguridad basada en este documento.
5. No eliminar ni cambiar la persistencia local hasta probar la importación y la restauración.

**Criterio de salida:** existe una decisión escrita sobre qué datos se importan a la cuenta inicial y qué verán las cuentas nuevas.

### Fase 1 — Preparar Supabase y los entornos

1. Crear un proyecto de Supabase y elegir una región adecuada para los usuarios esperados.
2. Configurar el proveedor de correo, confirmación de cuentas, recuperación de contraseñas y URLs de retorno de desarrollo y producción.
3. Instalar `@supabase/supabase-js` y `@supabase/ssr` cuando comience la implementación.
4. Crear `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Configurar las mismas variables en los entornos de Vercel que se usen (Preview y Production), con las URLs de Auth correspondientes.
6. Mantener los secretos fuera del repositorio. La llave `service_role` no debe incluirse en variables públicas ni en código que se envíe al navegador; la app normal debe operar con la llave publicable y políticas RLS.
7. Inicializar Supabase CLI y el directorio `supabase/` para gestionar migraciones versionadas desde el repositorio.

**Criterio de salida:** la app puede conectarse a un proyecto de desarrollo sin que ningún secreto quede en Git.

### Fase 2 — Crear el esquema mediante migraciones

1. Crear una migración SQL inicial para las tablas y relaciones acordadas.
2. Añadir restricciones para categorías, estados y cantidades válidas; definir claves foráneas y comportamiento ante borrados.
3. Añadir índices por propietario y por claves de relación.
4. Incorporar `source` o un campo equivalente para distinguir combinaciones recomendadas, combinaciones creadas por el usuario y referencias del Excel.
5. Añadir un identificador de origen estable (`source_key`) para facilitar importaciones repetibles de registros existentes.
6. Crear seed data únicamente para el entorno local de desarrollo; no insertar el armario de una persona en todas las cuentas.
7. Generar los tipos de TypeScript de Supabase a partir del esquema y mantenerlos actualizados con las migraciones.
8. Probar la migración desde una base vacía, no solo contra una base ya configurada manualmente.

**Criterio de salida:** una base local nueva puede crearse aplicando únicamente las migraciones versionadas.

### Fase 3 — Implementar y probar RLS

1. Activar Row Level Security en cada tabla del esquema expuesto.
2. Revocar permisos que no sean necesarios y otorgar solamente las operaciones requeridas a `authenticated`. Los visitantes `anon` no deben leer ni modificar armarios privados.
3. Crear políticas `SELECT`, `INSERT`, `UPDATE` y `DELETE` basadas en que el propietario de la fila coincida con `auth.uid()`.
4. Validar también las tablas de relación: propietario de combinación, prenda y asociación deben coincidir.
5. Impedir que las referencias de solo lectura puedan editarse o borrarse mediante una llamada directa a la API.
6. Probar cada tabla con acceso anónimo, usuario A y usuario B: A no debe poder leer, editar, borrar ni asociar registros de B.
7. Añadir pruebas SQL de políticas y ejecutarlas con las herramientas de pruebas de Supabase antes de publicar cambios.

**Criterio de salida:** las pruebas confirman que usuarios distintos están aislados y que las operaciones permitidas siguen funcionando para el propietario.

### Fase 4 — Añadir autenticación segura a Next.js

1. Crear utilidades separadas para crear clientes Supabase de servidor y de navegador con `@supabase/ssr`.
2. En Next.js 16 usar `proxy.ts` (no introducir `middleware.ts` de versiones anteriores) para mantener actualizadas las cookies de sesión siguiendo la guía vigente.
3. Verificar la identidad en el servidor con el método recomendado por Supabase, como `auth.getClaims()`. No confiar en datos de sesión no verificados ni usar `getSession()` como prueba de identidad en código de servidor.
4. Proteger las rutas privadas desde un layout de servidor o una estructura equivalente; no depender solamente de redirecciones en componentes del navegador.
5. Crear pantallas de registro, inicio de sesión, confirmación/retorno de Auth, recuperación de contraseña y cierre de sesión.
6. Mantener la interfaz existente dentro de la zona privada; adaptar navegación y `AppShell` para mostrar el usuario y el cierre de sesión.
7. Mostrar estados claros cuando no haya sesión, la sesión expire o falle una solicitud.

**Criterio de salida:** una cuenta puede entrar y salir, las rutas privadas no muestran datos sin autenticar y la sesión funciona tras recargar.

### Fase 5 — Reemplazar `localStorage` por operaciones persistentes

1. Mantener la interfaz y reemplazar gradualmente las operaciones síncronas de `WardrobeContext` por cargas y escrituras asíncronas.
2. Cargar solo datos del usuario autenticado; limpiar el estado en memoria al cerrar sesión o cambiar de cuenta para evitar que se muestre temporalmente el armario anterior.
3. Implementar altas, consultas, ediciones y eliminaciones de prendas en la base de datos.
4. Implementar combinaciones y sus prendas relacionadas. Guardar la combinación y sus relaciones de forma atómica; para operaciones con varios pasos, usar una transacción/RPC o una acción de servidor que evite dejar relaciones incompletas.
5. Mantener la regla actual al eliminar una prenda: quitar sus relaciones de las combinaciones propias y conservar las combinaciones.
6. Migrar `FavoritesContext` a almacenamiento persistente con restricciones únicas para que el mismo favorito no se duplique.
7. Añadir indicadores de carga, error y reintento; no mostrar mensajes de éxito si la escritura en la base de datos falló.
8. Evitar mantener dos fuentes de verdad. Una vez validada la migración, `localStorage` no debe seguir compitiendo con Supabase como almacenamiento permanente.
9. Conservar la preferencia de idioma en el perfil o en almacenamiento local, según se quiera sincronizarla entre dispositivos.

**Criterio de salida:** cambios en prendas, combinaciones y favoritos siguen presentes después de cerrar sesión, entrar de nuevo o usar otro dispositivo.

### Fase 6 — Importar los datos de la versión actual

1. Hacer el respaldo antes de iniciar la sesión con la versión nueva.
2. Importar únicamente los datos del navegador actual a la cuenta propietaria correspondiente; `localStorage` no contiene automáticamente datos de otros dispositivos.
3. Crear un flujo de importación de una sola vez (o una herramienta interna de administración) que lea el formato guardado actual, valide cada registro y muestre cuántas prendas y combinaciones se importarán.
4. Convertir los identificadores antiguos a UUID y mantener un mapa entre identificadores antiguos y nuevos para reconstruir las relaciones de prendas y combinaciones.
5. Usar `source_key`/marca de importación para que repetir el proceso no duplique registros.
6. Importar primero prendas, después combinaciones y relaciones, y al final los favoritos que estén disponibles.
7. Tener presente que los favoritos actuales no sobreviven a una recarga, porque hoy solo están en memoria; no existe un historial fiable que importar de sesiones anteriores.
8. Validar conteos, asociaciones, nombres, cantidad y datos opcionales antes de confirmar la importación.
9. No borrar el respaldo ni la copia local hasta verificar el resultado con la cuenta real.

**Criterio de salida:** los datos de la cuenta inicial coinciden con el origen y la importación se puede reintentar sin crear duplicados.

### Fase 7 — Pruebas funcionales, de aislamiento y de móvil

Probar como mínimo:

- Registro, confirmación, inicio, cierre y recuperación de acceso.
- Usuario A y B con armarios diferentes; no deben aparecer datos cruzados en ninguna pantalla, búsqueda, favorito ni combinación.
- Intentos directos de leer, editar y borrar datos ajenos; deben ser rechazados por RLS.
- Crear, editar y borrar prendas y combinaciones; probar las relaciones y la regla de eliminación de prendas.
- Guardar y quitar favoritos, recargar y comprobar que el estado se conserva.
- Referencias de solo lectura y comportamiento de sus favoritos.
- Sesión expirada, error de red, error de validación y reintento.
- Migración duplicada, importación incompleta y recuperación desde respaldo.
- Anchos móviles y escritorio; verificar que login, formularios, filtros, detalles y errores no desbordan la pantalla.

**Criterio de salida:** las pruebas de UI y RLS pasan y no se conoce un camino para consultar datos de otra cuenta.

### Fase 8 — Desplegar y operar

1. Aplicar las migraciones primero a un proyecto de prueba y validar la app con cuentas de prueba.
2. Configurar variables de entorno y URLs permitidas de Auth en Preview y Production de Vercel.
3. Aplicar migraciones de producción con el flujo de Supabase CLI y conservar el historial en Git.
4. Desplegar la aplicación y verificar registro, login, CRUD, favoritos y privacidad con dos cuentas reales de prueba.
5. Confirmar que no hay llaves secretas en el bundle del navegador ni en los logs.
6. Definir copias de seguridad y un procedimiento de restauración antes de almacenar datos reales de muchos usuarios.
7. Revisar errores de Auth y persistencia sin registrar contraseñas, tokens ni contenido privado innecesario.

**Criterio de salida:** producción usa el esquema versionado, las variables correctas, URLs de Auth de producción y comprobaciones de aislamiento satisfactorias.

## Estructura de archivos futura sugerida

La estructura puede adaptarse al código existente; no es necesario crear todos estos archivos en una sola tarea:

```text
supabase/
  migrations/
  seed.sql
  tests/
lib/
  supabase/
    client.ts
    server.ts
  database.types.ts
proxy.ts
app/
  login/
  signup/
  forgot-password/
  auth/
  (private)/
    layout.tsx
```

Las pantallas actuales de armario, combinaciones y favoritas pueden conservar sus componentes visuales. La refactorización debe centrarse inicialmente en autenticación, carga y persistencia de datos.

## Seguridad y operación: reglas obligatorias

- Toda tabla privada debe tener RLS activado antes de que la app la use.
- Nunca confiar únicamente en que la interfaz filtre por `user_id`; la base de datos también debe autorizar cada operación.
- No guardar contraseñas, tokens ni llaves secretas en tablas de usuario, `localStorage`, logs o Git.
- No poner `service_role` en variables `NEXT_PUBLIC_*` ni en código cliente.
- Verificar autorización en servidor para rutas/acciones privadas y mantener RLS como segunda barrera.
- Usar migraciones versionadas para cambios de esquema; no depender de modificaciones manuales no registradas en producción.
- Probar políticas RLS con más de una identidad antes de cada despliegue importante.
- Si se agregan fotos, usar un bucket privado y políticas de Storage por propietario, no URLs públicas para contenido privado.

## Documentación oficial útil

- [Supabase Auth y SSR para Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Migraciones de base de datos](https://supabase.com/docs/guides/deployment/database-migrations)
- [Pruebas de base de datos con Supabase CLI](https://supabase.com/docs/guides/local-development/testing/overview)

