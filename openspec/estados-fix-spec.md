# Spec — estados-fix

## Change 1: SupplyList agrupado por estado

### SC-1.1: Lookup de estado venezolano por coordenadas

Given un par (lat, lng) dentro del territorio venezolano
When se invoca `getStateForCoords(lat, lng)`
Then SHALL devolver el objeto del estado correspondiente con `name`, `abbreviation` y `region`

Given un par (lat, lng) fuera de cualquier bounding box conocido
When se invoca `getStateForCoords(lat, lng)`
Then SHALL devolver `null`

### SC-1.2: Agrupación visual en SupplyList

Given un conjunto de centros con recursos
When se renderiza SupplyList
Then SHALL agrupar los centros por estado usando `getStateForCoords`
And SHALL mostrar cada grupo como una sección con:

- Nombre del estado en `text-headline-sm` bold
- Cantidad de centros en el grupo como badge
- Los centros agrupados debajo (mismo card que hoy)

Given un centro sin coordenadas o con coordenadas fuera de los bounding boxes
When se renderiza la agrupación
Then SHALL aparecer en un grupo especial "Sin ubicación" al final

### SC-1.3: Secciones colapsables

Given un grupo de estado expandido
When el usuario hace clic en el encabezado del grupo
Then SHALL colapsar la sección (ocultar los centros)

Given un grupo de estado colapsado  
When el usuario hace clic en el encabezado del grupo
Then SHALL expandir la sección (mostrar los centros)

Given el primer render de SupplyList
Then TODOS los grupos SHALL aparecer expandidos por defecto

### SC-1.4: Search y filtros conviven con agrupación

Given un término de búsqueda activo
When se renderiza SupplyList
Then SHALL aplicar el filtro a todos los centros Y SOLO THEN agrupar los resultados

Given un filtro de tipo activo (ej. solo Hospitales)
When se renderiza SupplyList
Then SHALL filtrar Y agrupar SOLO los centros del tipo seleccionado

Given un filtro de recurso (cubierto/necesario)
When se renderiza un grupo
Then SHALL respetar el mismo filtro por recurso que hoy (aplica por igual a todos los grupos)

### SC-1.5: Sin afectar navegación

Given un centro en un grupo colapsado o expandido
When el usuario hace clic en su nombre
Then SHALL ejecutar `onCenterSelect(center)` igual que hoy
And SHALL cerrar el panel (si así está configurado)

---

## Change 2: Límite de caracteres en unidad personalizada

### SC-2.1: Input acotado

Given el input de unidad personalizada visible (unit === "otro")
When el usuario escribe
Then SHALL aceptar MÁXIMO 15 caracteres

Given el input con `maxLength={15}`
When el usuario intenta escribir más de 15 caracteres
Then SHALL no permitir ingresar más

---

## No funcional

- SHALL no agregar dependencias externas
- SHALL no modificar DB schema ni tipos de entidad
