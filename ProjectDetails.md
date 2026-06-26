Bien. Con todo esto, te entrego el documento de requerimientos completo y actualizado.

---

# Refugios y Ayuda Ven — Documento de Requerimientos v1.1

## Contexto y restricciones de partida

- Despliegue hoy en Vercel/Netlify (serverless)
- Base de datos recomendada: Supabase (Postgres + realtime)
- Publicación abierta sin login
- Moderación reactiva por equipo de 2-3 personas
- Prioridad: velocidad de uso sobre control de datos

---

## Entidades del sistema

El sistema maneja dos tipos de objetos radicalmente distintos que conviven en el mapa:

**Centro** — punto fijo institucional o colectivo (refugio, hospital, clínica, centro de acopio). Persiste indefinidamente hasta que un moderador lo elimine.

**Solicitud de ayuda** — punto efímero individual publicado por una persona en necesidad. Expira a las 24 horas de su creación automáticamente.

Esta distinción debe ser visible en el mapa en todo momento.

---

## Requerimientos funcionales

**RF-01 — Mapa principal**
Vista de mapa (OpenStreetMap + Leaflet) que muestra simultáneamente centros y solicitudes de ayuda con iconos diferenciados por tipo. Las solicitudes de tipo Rescate tienen tratamiento visual prioritario: icono distinto, color rojo, y se renderizan sobre cualquier otro marcador. El mapa carga con caché de tiles para funcionar con conexión débil.

**RF-02 — Ficha de centro**
Al tocar un marcador de centro se muestra: nombre, tipo (refugio / hospital / clínica / acopio), dirección, número(s) de emergencia, timestamp de última actualización, y lista de recursos necesitados. Para centros de tipo hospitalario se agregan dos campos adicionales: cantidad de heridos atendidos y puestos disponibles para nuevos heridos.

**RF-03 — Publicación de centro**
Formulario abierto sin autenticación. Campos requeridos: nombre, tipo, coordenadas (botón "usar mi ubicación" + ajuste manual en mapa), dirección textual, al menos un teléfono de emergencia. La publicación es visible de inmediato en el mapa.

**RF-04 — Recursos por centro**
Cada centro tiene una lista viva de recursos necesitados. Cualquiera puede agregar un recurso o marcarlo como cubierto. Cada entrada tiene timestamp visible. Si una entrada supera los 5 minutos sin ser confirmada, se marca visualmente como "sin confirmar" — no se elimina, pero el usuario sabe que el dato puede estar desactualizado. Confirmar un recurso reinicia su contador.

**RF-05 — Publicación de solicitud de ayuda individual**
Formulario abierto sin autenticación. El usuario elige un tipo de ayuda (Comida, Agua, Medicamentos, Rescate), escribe un título y una descripción. La ubicación se toma automáticamente del GPS del dispositivo con posibilidad de ajuste manual. La solicitud aparece en el mapa inmediatamente con su icono correspondiente. A las 24 horas de su creación desaparece del mapa automáticamente — no se borra de la base de datos, solo deja de mostrarse.

**RF-06 — Tratamiento prioritario de solicitudes de Rescate**
Las solicitudes de tipo Rescate se renderizan con icono rojo y en capa superior a cualquier otro marcador. En la vista de lista (si existe) aparecen primero independientemente del orden cronológico.

**RF-07 — Panel de moderación**
Ruta protegida por contraseña (sin sistema de auth complejo). Permite: ocultar o eliminar centros y solicitudes reportados, ver la cola de reportes pendientes, y ver un log básico de acciones con timestamp y descripción. Los moderadores también pueden marcar una solicitud de ayuda como resuelta manualmente antes de las 24 horas.

**RF-08 — Reporte de contenido falso**
Cualquier usuario puede reportar un centro o solicitud como falso o sospechoso desde su ficha. El reporte lo encola en el panel de moderación y añade un indicador visual discreto al marcador hasta que un moderador lo resuelva.

---

## Requerimientos no funcionales

**RNF-01 — Disponibilidad** Serverless resuelve el escalado. La base de datos debe soportar escrituras concurrentes — Supabase Postgres con row-level security desactivado en v1 para simplicidad.

**RNF-02 — Resiliencia de red** Lecturas con caché local. Escrituras con reintento silencioso. La UI nunca bloquea esperando respuesta del servidor — muestra el dato optimistamente y corrige si falla.

**RNF-03 — Mobile-first** Web app responsive, operable con una mano. Sin instalación requerida. Formularios completables en menos de 60 segundos.

**RNF-04 — Legibilidad de emergencia** Alto contraste, fuente mínima de 16px en móvil, sin animaciones. Teléfonos y puestos disponibles visibles sin scroll en la ficha de centro.

**RNF-05 — Expiración de solicitudes** Un proceso serverless (Supabase Edge Function o cron en Vercel) corre cada hora y marca como expiradas las solicitudes con más de 24 horas. No se eliminan — se archivan para posible análisis posterior.

---

## Iconografía del mapa

| Entidad | Icono sugerido | Color |
|---|---|---|
| Refugio | Casa / techo | Azul |
| Hospital / Clínica | Cruz médica | Verde |
| Centro de acopio | Caja / paquete | Naranja |
| Solicitud — Comida | Tenedor | Amarillo |
| Solicitud — Agua | Gota | Celeste |
| Solicitud — Medicamentos | Píldora | Verde claro |
| Solicitud — Rescate | Alerta / sirena | Rojo (prioridad visual) |

---

## Fuera de scope en v1

- Autenticación de usuarios
- Notificaciones push
- Chat o mensajería
- Historial de cambios
- Integración con organismos oficiales
- Modo offline completo (PWA)
- Multiidioma

---

## Tabla de riesgos

| Riesgo | Mitigación técnica | Mitigación humana |
|---|---|---|
| Datos falsos | Reporte visible + TTL de recursos | Equipo revisa panel cada 30 min |
| Caída bajo carga | Serverless + Supabase gestionado | Monitorear logs Vercel |
| Solicitudes de rescate falsas | Destacadas visualmente para moderación rápida | Prioridad en revisión del equipo |
| Expiración no procesada | Cron cada hora con log | Verificar manualmente si el cron falla |
| Nadie encuentra la app | Fuera de scope técnico | Difusión en redes, grupos de WhatsApp, medios |

---

Con esto tienes suficiente para sentarte a codear sin ambigüedades. El siguiente paso concreto que recomiendo es: crear el proyecto en Supabase, definir las dos tablas (`centers` y `help_requests`) con sus campos exactos, y arrancar por el mapa con marcadores estáticos antes de conectar la base de datos. ¿Quieres que definamos el schema de base de datos ahora?
