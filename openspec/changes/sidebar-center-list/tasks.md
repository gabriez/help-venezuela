# Tasks: Sidebar Center List

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 250–320 |
| 400-line budget risk | Medium |
| Chained PRs recommended | No |
| Suggested split | Single PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Medium

## Phase 1: Foundation — new prop + data pipeline

- [x] 1.1 Add `onCenterSelect?: (center: EmergencyEntity) => void` to `ResourceFilterProps`
- [x] 1.2 Add `searchQuery` state (`useState("")`) and `expandedStates` state (`useState<Set<string>>(new Set())`)
- [x] 1.3 Import `getStateForCoords` from `@/lib/venezuela-states`; import `Search`, `ChevronDown` icons
- [x] 1.4 Add `useMemo` for state-grouped centers: filter by `searchQuery` name match → group by `getStateForCoords` → sort alphabetically, unknown last
- [x] 1.5 Add `useMemo` for filtered requests: filter by `searchQuery` name match against `title`
- [x] 1.6 Add `toggleGroup` callback matching SupplyList's `expandedStates` Set pattern

## Phase 2: Layout restructure — sticky filters + scrollable list

- [x] 2.1 Change outer container from `div.p-4.space-y-6.overflow-y-auto.h-full` to `flex flex-col h-full`
- [x] 2.2 Wrap filter section (close + LocationSearch + type checkboxes) in `shrink-0` div
- [x] 2.3 Add `flex-1 overflow-y-auto` scrollable content div for center list + requests section
- [x] 2.4 Wrap summary footer in `shrink-0` div

## Phase 3: Center list UI with collapsible state groups

- [x] 3.1 Add name search input inside the scrollable area (Search icon + input + clear button, SupplyList-style)
- [x] 3.2 Add state-grouped center list: for each state group, collapsible header (state name + count badge + ChevronDown)
- [x] 3.3 Add center cards inside expanded groups: type badge (colored dot + `ENTITY_CONFIGS` label), name button, "Ir a ubicación" button → calls `onCenterSelect(center)`
- [x] 3.4 Show "No hay centros" when centers filtered list is empty

## Phase 4: Requests section

- [x] 4.1 Add "Solicitudes de ayuda" section below center list with "Vencen en 24h" note
- [x] 4.2 Render request cards: title + type badge
- [x] 4.3 Show "No hay solicitudes" when filtered list is empty

## Phase 5: Wire onCenterSelect in page.tsx

- [x] 5.1 Add `onCenterSelect` prop to `SidebarWithTour` type
- [x] 5.2 Pass `onCenterSelect={(c) => { handleSupplyListCenterSelect(c); setSidebarOpen(false); }}` to `<ResourceFilter>`
- [x] 5.3 Pass through from `HomePage` via `SidebarWithTour` invocation

## Phase 6: Cleanup — verify scroll & existing features

- [x] 6.1 Verify type checkboxes toggle still works
- [x] 6.2 Verify summary section renders counts correctly
- [x] 6.3 Verify scroll behavior: filters stay visible, list scrolls, summary pinned
- [x] 6.4 Remove any dead code or commented blocks
