---
name: Refugios y Ayuda Ven - Emergency Network
colors:
  surface: '#0f0f12'
  surface-dim: '#0f0f12'
  surface-bright: '#27272a'
  surface-container-lowest: '#09090b'
  surface-container-low: '#1a1a1e'
  surface-container: '#202023'
  surface-container-high: '#27272a'
  surface-container-highest: '#3f3f46'
  on-surface: '#fafafa'
  on-surface-variant: '#a1a1aa'
  inverse-surface: '#fafafa'
  inverse-on-surface: '#27272a'
  outline: '#52525b'
  outline-variant: '#3f3f46'
  surface-tint: '#f97316'
  primary: '#f97316'
  on-primary: '#1c0c00'
  primary-container: '#c2410c'
  on-primary-container: '#ffedd5'
  inverse-primary: '#ea580c'
  secondary: '#06b6d4'
  on-secondary: '#042f3a'
  secondary-container: '#0891b2'
  on-secondary-container: '#ecfeff'
  tertiary: '#10b981'
  on-tertiary: '#022c22'
  tertiary-container: '#059669'
  on-tertiary-container: '#d1fae5'
  error: '#ef4444'
  on-error: '#450a0a'
  error-container: '#dc2626'
  on-error-container: '#fef2f2'
  primary-fixed: '#ffedd5'
  primary-fixed-dim: '#fed7aa'
  on-primary-fixed: '#431007'
  on-primary-fixed-variant: '#c2410c'
  secondary-fixed: '#ecfeff'
  secondary-fixed-dim: '#a5f3fc'
  on-secondary-fixed: '#083344'
  on-secondary-fixed-variant: '#0e7490'
  tertiary-fixed: '#d1fae5'
  tertiary-fixed-dim: '#86efac'
  on-tertiary-fixed: '#022c22'
  on-tertiary-fixed-variant: '#047857'
  background: '#0f0f12'
  on-background: '#fafafa'
  surface-variant: '#202023'
typography:
  display-xl:
    fontFamily: Sora
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-xl-mobile:
    fontFamily: Sora
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 38px
  headline-lg:
    fontFamily: Sora
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-md:
    fontFamily: Sora
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  headline-sm:
    fontFamily: Sora
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-emergency:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 20px
    letterSpacing: 0.03em
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-padding: 16px
  gutter: 12px
  touch-target: 48px
---

## Brand & Style

Refugios y Ayuda Ven es una **red de emergencia ciudadana** para Venezuela. El diseño prioriza **velocidad, claridad y funcionamiento en condiciones adversas** — baja conexión, batería limitada, estrés, dispositivos de gama media.

El estilo es **Funcionalismo de Emergencia**. No hay decoración que no sirva: cada elemento visual tiene un propósito operativo. La interfaz es oscura por defecto para ahorrar batería en pantallas AMOLED y reducir el deslumbramiento en exteriores nocturnos. Los mapas y marcadores son el centro de todo.

**Principios rectores:**

- **Mobile-first:** la app se opera con una mano. Los formularios se completan en menos de 60 segundos.
- **Contenido sobre continente:** los datos críticos (teléfonos, recursos, tipo de rescate) son visibles sin scroll.
- **La urgencia manda:** las solicitudes de Rescate (rojo) tienen prioridad visual absoluta sobre cualquier otro marcador.
- **Sin login, sin fricción:** cualquiera puede publicar. La moderación es reactiva.

## Colors

La paleta usa un **fondo oscuro profundo** (#0f0f12) que maximiza el contraste de los marcadores en el mapa y reduce la fatiga visual en uso prolongado.

### Colores funcionales del mapa

Estos colores identifican cada tipo de entidad y deben mantenerse consistentes en marcadores y etiquetas:

| Entidad | Color | Hex | Rol |
|---|---|---|---|
| Refugio | Azul | #3b82f6 | Punto fijo institucional |
| Hospital / Clínica | Verde esmeralda | #10b981 | Centro de salud |
| Centro de acopio | Naranja | #f97316 | Punto de donación / logística |
| Solicitud — Rescate | **Rojo prioridad** | #ef4444 | Emergencia vital — capa superior |
| Solicitud — Comida | Amarillo | #eab308 | Necesidad de alimentos |
| Solicitud — Agua | Celeste | #06b6d4 | Necesidad de agua potable |
| Solicitud — Medicamentos | Verde lima | #84cc16 | Necesidad farmacéutica |

### Sistema de color Material

- **Primary (Naranja #f97316):** llamadas a la acción principales, botones primarios, enlaces activos. El naranja comunica urgencia sin el pánico del rojo.
- **Secondary (Cian #06b6d4):** acciones secundarias, chips informativos, elementos de navegación. Contrasta con el naranja.
- **Tertiary (Verde #10b981):** confirmaciones, recursos cubiertos, estado positivo.
- **Error (Rojo #ef4444):** reservado exclusivamente para solicitudes de Rescate, botones destructivos, alertas críticas. No usar para decoración.
- **Neutrals:** escala de grises cálidos sobre fondo #0f0f12. El texto principal es #fafafa (blanco suave) para máximo contraste sin fatiga.

## Typography

### Sistema de dos fuentes

1. **Sora** — Headlines y títulos. Es moderna, clara y con peso visual. Usar en pesos 600-800.
2. **Inter** — Cuerpo de texto, labels, formularios. Legibilidad excepcional incluso en tamaños pequeños.
3. **JetBrains Mono** — Datos técnicos (IDs, coordenadas, timestamps). Asegura que caracteres similares (0/O, 1/l) no se confundan.

### Reglas de emergencia

- **Tamaño mínimo en móvil: 16px** para body — incluso en labels. La emergencia no perdona letra chica.
- Headlines son compactas (leading ajustado) para maximizar información visible en pantalla.
- Los teléfonos y datos de contacto se muestran en `label-emergency` (16px/700) — no se ocultan detrás de interacciones.
- Sin animaciones ni transiciones. La información debe estar disponible instantáneamente.

## Layout & Spacing

### Mobile-first grid

- **4 columnas** en mobile, **12 columnas** en desktop (>768px).
- El contenido principal es de ancho completo en mobile — sin márgenes laterales que desperdicien espacio.
- En desktop, el mapa ocupa el ancho total con paneles superpuestos (drawer/ficha).

### Touch targets

- Todos los elementos interactivos mantienen **mínimo 48px de altura**.
- Los botones de acción principal ocupan el ancho completo en mobile para facilitar el uso con una mano.
- Los marcadores del mapa tienen área táctil ampliada (44x44px mínimo visual + padding).

### Jerarquía vertical

- **Mapa:** siempre visible, ocupa toda la pantalla. Los paneles se superponen.
- **Panel inferior (bottom sheet):** fichas de centro y solicitudes. Ocupa ~40% de la altura en reposo, ~80% expandido.
- **Floating Action Button (FAB):** "+" para publicar nuevo centro o solicitud. Posición fija abajo-derecha.

## Elevation & Depth

La app usa **capas transparentes** sobre el mapa. No hay sombras decorativas — solo opacidad y backdrop-filter:

- **Nivel 0 (base):** Mapa. Sin elevación.
- **Nivel 1 (paneles):** Superficies semitransparentes con backdrop blur. Ej: panel de filtros, fichas plegadas. Fondo: rgba(15, 15, 18, 0.9) + backdrop-blur(20px).
- **Nivel 2 (modales/FAB):** Opaco con borde sutil. Fondo: #202023 con borde 1px #3f3f46.
- **Marcadores:** Sin sombra. Usar glow sutil en el marcador de Rescate (rojo) y borde blanco de 2px para contraste sobre el mapa.

## Shapes

- **Predeterminado: 8px (rounded-md)** para cards, inputs, paneles.
- **Botones principales: 12px (rounded-lg)** para que se distingan visualmente.
- **Chips y badges: 4px (rounded-sm)** — más técnicos, menos "burbuja".
- **FAB: 16px (rounded-xl)** — se diferencia del resto.
- Sin border-radius en elementos de mapa (marcadores, leyenda).

## Components

### Mapa (Leaflet/OSM)

- El mapa **no tiene bordes** — ocupa todo el viewport.
- Los controles de zoom se estilizan con los colores del sistema.
- Marcadores personalizados con iconos SVG: fondo circular con borde blanco de 2px, icono en color correspondiente.
- Los marcadores de **Rescate** tienen un glow rojo pulsante (1 flash por segundo, no animación continua).

### Bottom Sheet (Ficha de centro/solicitud)

- Se abre desde abajo, cubriendo ~40% de la pantalla.
- Header: nombre + tipo + distancia. Teléfono siempre visible.
- Body: recursos necesitados (con estado de confirmación), descripción.
- Footer: botón "Reportar", botón "Compartir", botón "Marcar cubierto" (si aplica).
- Pull-handle visible en la parte superior para expandir/cerrar.

### Formularios

- Sin labels flotantes — los labels están **siempre visibles arriba** del campo.
- Inputs con fondo más claro (#1a1a1e) y borde 1px (#3f3f46).
- Focus: borde primary (#f97316) 2px.
- Botón "Usar mi ubicación" grande y destacado — icono de GPS + texto.
- Selector de tipo con chips visuales (icono + texto), no dropdown.

### Panel de moderación

- Ruta protegida por contraseña simple.
- Diseño tipo inbox: lista vertical de reportes con estado, timestamp, y acciones (ocultar/eliminar/ignorar).
- Cada item muestra el tipo de entidad, ubicación aproximada, y motivo del reporte.
- Log de acciones: tabla cronológica simple.

### Botón de reportar

- Icono de bandera o "!" dentro de la ficha.
- Al tocarlo, abre un modal mínimo: selector de motivo (texto libre) + enviar.
- No requiere confirmación — el reporte se envía inmediatamente al panel.

## Iconografía del mapa

Usar iconos SVG inline (sin librerías externas) para máxima velocidad:

- **Refugio:** icono de casa/techo en #3b82f6
- **Hospital/Clínica:** cruz médica en #10b981
- **Centro de acopio:** caja/paquete en #f97316
- **Solicitud — Comida:** tenedor/cuchara en #eab308
- **Solicitud — Agua:** gota en #06b6d4
- **Solicitud — Medicamentos:** píldora en #84cc16
- **Solicitud — Rescate:** sirena/alert en #ef4444 (con borde blanco + glow)

Los iconos miden 24x24px dentro de un círculo de 36x36px con fondo blanco y borde de 2px del color correspondiente.

## Responsive

| Breakpoint | Columns | Layout |
|---|---|---|
| < 480px (mobile) | 4 | Mapa full + bottom sheet |
| 480-768px (tablet) | 8 | Mapa + panel lateral colapsable |
| > 768px (desktop) | 12 | Mapa + sidebar fijo de 380px |
