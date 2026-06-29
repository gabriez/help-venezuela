# Resource Filter Specification

## Purpose

Sidebar filter panel controlling which entity markers appear on the map. Provides type toggles, location search, a state-grouped center list with name search, and a summary section.

## Requirements

### Requirement: Type Checkboxes

The filter MUST render a checkbox per entity type present in the data.

#### Scenario: Happy path — toggle type
- GIVEN entity types loaded in the sidebar
- WHEN the user clicks a type checkbox
- THEN `visibleTypes` toggles that type
- AND the map hides or shows markers accordingly

#### Scenario: Edge case — no data loaded
- GIVEN no centers or requests exist
- WHEN the type section renders
- THEN it shows "No hay datos cargados."

### Requirement: Location Search

The filter SHOULD render a `LocationSearch` input when `onSearchSelect` is provided.

#### Scenario: Happy path — search location
- GIVEN the LocationSearch input is visible
- WHEN the user types and selects a result
- THEN `onSearchSelect(result)` is called

### Requirement: State-Grouped Center List

The filter MUST render centers grouped by Venezuelan state with collapsible groups and an "Ir a ubicación" button per center.

#### Scenario: Happy path — browse centers by state
- GIVEN centers loaded in the sidebar
- WHEN the user scrolls to the center list section
- THEN centers appear grouped by state with collapsible headers

#### Scenario: Happy path — navigate to center
- GIVEN a center with an "Ir a ubicación" button
- WHEN the user clicks the button
- THEN `onCenterSelect(center)` fires

### Requirement: Name Search

A search input MUST filter centers and requests by name in real-time.

#### Scenario: Happy path — real-time filtering
- GIVEN a search query typed into the input
- WHEN the user types
- THEN only matching centers and requests remain visible
- AND non-matching items are hidden

#### Scenario: Edge case — clear search
- GIVEN an active search query filtering the list
- WHEN the user clears the search input
- THEN all centers and requests become visible again

### Requirement: Request Section

Help requests MUST render in a dedicated section below centers, labeled with 24h TTL metadata.

#### Scenario: Happy path — request section renders
- GIVEN loaded help requests
- THEN they appear under "Solicitudes de ayuda" below centers
- AND the section shows "Vencen en 24h"

### Requirement: Summary Section

The filter MUST show entity type counts by type label, icon, and count.

#### Scenario: Happy path — summary renders
- GIVEN entity data loaded
- THEN each present type shows label, icon, and count in the summary

### Requirement: Scroll Integrity

The filter panel MUST maintain scrollable content via `overflow-y-auto`.

#### Scenario: Happy path — scrollable content
- GIVEN more content than the sidebar height
- WHEN the user scrolls
- THEN the content scrolls without overflowing the sidebar
