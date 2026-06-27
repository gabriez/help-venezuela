# SDD Spec — RF-02 (Ficha de centro) + RF-03 (Publicación de centro)

**RFC 2119 keywords:** MUST, SHOULD, MAY, MUST NOT, SHOULD NOT

---

## RF-02 — Ficha de centro

### Escenario 2.1: Abrir ficha desde marcador

**Given** un centro visible en el mapa
**When** el usuario toca/hace clic en su marcador
**Then** se MUST abrir un panel (CenterSheet) desde abajo
**And** el panel MUST mostrar:

- nombre del centro
- tipo (con badge de color según ENTITY_CONFIGS)
- dirección
- al menos un número de teléfono
- timestamp de última actualización en formato legible
- lista de recursos con su estado (needed / covered / unconfirmed)
- descripción textual

### Escenario 2.2: Ficha de hospital

**Given** el centro seleccionado es de tipo `Hospital`
**Then** la ficha MUST mostrar además:

- cantidad de heridos atendidos
- puestos disponibles para nuevos heridos

### Escenario 2.3: Cerrar ficha

**Given** el CenterSheet está abierto
**When** el usuario toca fuera del panel o hace swipe down
**Then** el panel MUST cerrarse
**And** el mapa MUST restaurar el estado sin selección

### Escenario 2.4: Responsive

**Given** el viewport es menor a 768px
**Then** el CenterSheet MUST ocupar ~40% de la altura en reposo
**And** SHOULD ser expandible a ~80%

**Given** el viewport es mayor o igual a 768px
**Then** el CenterSheet SHOULD mostrarse como panel lateral derecho

### Escenario 2.5: Recursos con estado

**Given** un recurso tiene `status: 'unconfirmed'`
**Then** MUST mostrarse con indicador visual "sin confirmar"
**Given** un recurso tiene `status: 'covered'`
**Then** MUST mostrarse como cubierto (check, color tertiary)
**Given** un recurso tiene `status: 'needed'`
**Then** MUST mostrarse como necesario

---

## RF-03 — Publicación de centro

### Escenario 3.1: Abrir formulario

**Given** el mapa está visible
**When** el usuario toca el FAB "+"
**Then** MUST abrirse un modal/drawer con el formulario CenterForm

### Escenario 3.2: Seleccionar ubicación

**Given** el formulario está abierto
**When** el usuario toca "Usar mi ubicación"
**Then** el sistema MUST obtener las coordenadas vía Geolocation API
**And** MUST mostrar la ubicación en el mapa

**Given** el formulario está abierto
**When** el usuario hace clic/tap en el mapa
**Then** las coordenadas MUST actualizarse a la posición seleccionada

### Escenario 3.3: Campos requeridos

**Given** el formulario está abierto
**When** el usuario intenta enviar sin completar nombre, tipo, coordenadas, dirección o teléfono
**Then** MUST mostrar error visual en los campos faltantes
**And** MUST NO enviar el formulario

### Escenario 3.4: Publicación exitosa

**Given** todos los campos requeridos están completos
**When** el usuario toca "Publicar centro"
**Then** MUST agregarse al listado de centros local (useState)
**And** MUST mostrarse inmediatamente en el mapa (escritura optimista)
**And** MUST cerrarse el formulario
**And** MUST mostrarse feedback visual de confirmación

### Escenario 3.5: Cancelar publicación

**Given** el formulario está abierto
**When** el usuario toca fuera del modal o el botón "Cancelar"
**Then** MUST cerrarse el formulario
**And** MUST NO agregarse ningún centro

### Escenario 3.6: Selector de tipo

**Given** el formulario está abierto
**Then** el selector de tipo MUST usar chips visuales con icono (NO dropdown)
**And** el chip seleccionado MUST resaltarse con el color correspondiente

---

## Reglas de datos

### EmergencyEntity (centro)

```
id:          string (generated: 'center-{timestamp}')
type:        EntityType (enum)
name:        string (requerido)
lat:         number (requerido, -90 a 90)
lng:         number (requerido, -180 a 180)
phone:       string (requerido, al menos 1)
address:     string (requerido)
description: string (opcional)
timestamp:   string (ISO 8601, auto-generado)
resources:   ResourceItem[] (opcional, por defecto [])
injuredCount?:  number (solo hospital)
availableBeds?: number (solo hospital)
```

### Ubicación

- Se obtiene vía `navigator.geolocation.getCurrentPosition()`
- También se puede seleccionar haciendo clic en un mapa minimapa
- El mapa de selección MUST ser interactivo (Leaflet) dentro del formulario
