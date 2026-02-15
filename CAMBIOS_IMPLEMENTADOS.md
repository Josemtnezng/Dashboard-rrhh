# Dashboard RRHH - Cambios Implementados

## 🌍 Cambio de Idioma Global

- **Idioma por defecto cambiado a español (es)**
- Archivo: `/src/i18n/index.ts`

## 📝 Traducciones Actualizadas

Se añadieron traducciones completas en:

- `src/i18n/locales/es.json` - Español
- `src/i18n/locales/gb.json` - Inglés

### Nuevas claves de traducción:

- **Fichajas**: `timesheets.*` - Entrada/Salida, ubicación, estado
- **Comunicados**: `messages.*` - Mensajes, remitente, estado, respuestas

## 🕐 Sistema de Fichajas (Time Tracking)

### Datos y Tipos

- **Archivo**: `/src/pages/timesheets/types.ts`
- **Tipos**: `Timesheet` con campos de entrada/salida y geolocalización

### Datos Iniciales

- **Archivo**: `/src/data/pages/timesheets.ts`
- Datos de ejemplo con geolocalización

### Store de Pinia

- **Archivo**: `/src/stores/timesheets.ts`
- Gestiona el estado de los fichajas

### Páginas Vue

#### 👤 Para Usuarios

- **Archivo**: `/src/pages/timesheets/TimesheetsPage.vue`
- **Funcionalidades**:
  - Botón "Marcar Entrada" con geolocalización
  - Botón "Marcar Salida" con geolocalización
  - Historial de fichajas del día
  - Vista de detalles con ubicación exacta (latitud/longitud)

#### 👨‍💼 Para Administradores

- **Archivo**: `/src/pages/timesheets/TimesheetsAdminPage.vue`
- **Funcionalidades**:
  - Ver fichajas de todos los empleados
  - Filtrar por empleado, fecha y estado
  - Modal con detalles completos de cada fichaje
  - Información de ubicación y hora exacta

## 💬 Sistema de Comunicados (Messaging)

### Datos y Tipos

- **Archivo**: `/src/pages/messages/types.ts`
- **Tipos**: `Message` con estados (pending, accepted, declined, responded)

### Datos Iniciales

- **Archivo**: `/src/data/pages/messages.ts`
- Datos de ejemplo de comunicados

### Store de Pinia

- **Archivo**: `/src/stores/messages.ts`
- Gestiona el estado de los comunicados

### Páginas Vue

#### 👤 Para Usuarios

- **Archivo**: `/src/pages/messages/MessagesPage.vue`
- **Funcionalidades**:
  - Botón para crear nuevo comunicado
  - Enviar mensaje al administrador con asunto y contenido
  - Ver estado del comunicado (Pendiente, Respondido, etc.)
  - Modal para ver respuesta del administrador

#### 👨‍💼 Para Administradores

- **Archivo**: `/src/pages/messages/MessagesAdminPage.vue`
- **Funcionalidades**:
  - Ver todos los comunicados de empleados
  - Filtrar por remitente, asunto y estado
  - Marcar como "Aceptado" o "Declinar"
  - Responder con mensaje personalizado
  - Ver historial de respuestas

## 🛣️ Rutas Añadidas

En `/src/router/index.ts`:

```typescript
{
  name: 'timesheets',
  path: 'timesheets',
  component: () => import('../pages/timesheets/TimesheetsPage.vue'),
},
{
  name: 'timesheets-admin',
  path: 'timesheets-admin',
  component: () => import('../pages/timesheets/TimesheetsAdminPage.vue'),
  meta: { roles: ['admin'] },
},
{
  name: 'messages',
  path: 'messages',
  component: () => import('../pages/messages/MessagesPage.vue'),
},
{
  name: 'messages-admin',
  path: 'messages-admin',
  component: () => import('../pages/messages/MessagesAdminPage.vue'),
  meta: { roles: ['admin'] },
},
```

## 📋 Menú de Navegación Actualizado

En `/src/components/sidebar/NavigationRoutes.ts`:

Se añadieron las siguientes opciones al menú:

- **Fichajas** → `/timesheets` (usuarios) y `/timesheets-admin` (admin)
- **Comunicados** → `/messages` (usuarios) y `/messages-admin` (admin)

## ✨ Características Generales

### Fichajas (Time Tracking)

- ✅ Geolocalización automática (latitud, longitude, dirección)
- ✅ Registro de entrada y salida
- ✅ Historial con detalles de ubicación
- ✅ Vista para administrador con información completa
- ✅ Filtros avanzados por empleado, fecha y estado

### Comunicados (Messaging)

- ✅ Envío de mensajes con asunto y contenido
- ✅ Sistema de estados (Pendiente, Aceptado, Declinado, Respondido)
- ✅ Respuesta personalizada del administrador
- ✅ Ver historial de comunicación
- ✅ Filtros por remitente, asunto y estado

## 🎨 Estilo y UX

- Componentes diseñados con Vuestic UI
- Interfaz responsiva (mobile-friendly)
- Modal para detalles y respuestas
- Chips de estado con colores diferenciados
- Tablas con filtros y búsqueda

## 📦 Archivos Creados/Modificados

### Nuevos Archivos:

- `/src/pages/timesheets/types.ts`
- `/src/pages/timesheets/TimesheetsPage.vue`
- `/src/pages/timesheets/TimesheetsAdminPage.vue`
- `/src/pages/messages/types.ts`
- `/src/pages/messages/MessagesPage.vue`
- `/src/pages/messages/MessagesAdminPage.vue`
- `/src/data/pages/timesheets.ts`
- `/src/data/pages/messages.ts`
- `/src/stores/timesheets.ts`
- `/src/stores/messages.ts`

### Archivos Modificados:

- `/src/i18n/index.ts` - Cambio del idioma por defecto a español
- `/src/i18n/locales/es.json` - Traducciones en español
- `/src/i18n/locales/gb.json` - Traducciones en inglés
- `/src/router/index.ts` - Nuevas rutas
- `/src/components/sidebar/NavigationRoutes.ts` - Nuevas opciones de menú

## 🚀 Próximos Pasos (Opcional)

1. Conectar con API real para persistencia
2. Implementar notificaciones en tiempo real
3. Agregar reportes y estadísticas de asistencia
4. Integración con sistemas de RH
5. Envío de notificaciones por email
6. Auditoría de cambios
