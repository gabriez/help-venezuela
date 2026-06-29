# Center List Sidebar Specification

## Purpose

A state-grouped browsable list of aid centers and help requests embedded in the sidebar filter panel. Users search by name, browse centers grouped by Venezuelan state, and navigate directly to a center on the map via "Ir a ubicación".

## Requirements

### Requirement: State-Grouped Center List

Centers MUST be grouped by Venezuelan state using `getStateForCoords(lat, lng)`.

#### Scenario: Happy path — centers grouped by state
- GIVEN centers distributed across multiple Venezuelan states
- WHEN the center list renders
- THEN each center appears under its corresponding state header
- AND states sort alphabetically, with unknown locations last

#### Scenario: Edge case — coordinates outside Venezuela
- GIVEN a center with lat/lng outside all state bounding boxes
- WHEN the list renders
- THEN the center appears under a "Sin ubicación" group

### Requirement: Collapsible State Groups

State groups MUST be collapsible via click on the header, matching the SupplyList pattern.

#### Scenario: Happy path — toggle expansion
- GIVEN a collapsed state group
- WHEN the user clicks the state header
- THEN the group expands to show its centers
- AND the chevron icon rotates to indicate expanded state

### Requirement: Name Search

A search input MUST filter both centers and help requests by name in real-time.

#### Scenario: Happy path — search filters list
- GIVEN centers and requests loaded in the sidebar
- WHEN the user types a search query
- THEN only items with matching names remain visible
- AND non-matching items are hidden

#### Scenario: Edge case — no matches
- GIVEN a search query matching no centers or requests
- WHEN the user types the query
- THEN the center list shows "No hay centros"
- AND the request section shows "No hay solicitudes"

### Requirement: Map Navigation Button

Each center entry MUST display a "Ir a ubicación" button that triggers `onCenterSelect`.

#### Scenario: Happy path — navigate to center
- GIVEN a visible center card in the list
- WHEN the user clicks "Ir a ubicación"
- THEN `onCenterSelect(center)` is called with that center
- AND the map flies to the center's coordinates

### Requirement: Request Section

Help requests MUST appear in a separate section below the center list, labeled with 24h TTL metadata.

#### Scenario: Happy path — requests below centers
- GIVEN loaded help requests
- WHEN the sidebar renders
- THEN requests appear below centers under "Solicitudes de ayuda"
- AND a note reads "Vencen en 24h"
- AND requests are NOT grouped by state
