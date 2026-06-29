# Design: Center List in ResourceFilter Sidebar

## Technical Approach

Add a state-grouped center list with name search to the ResourceFilter sidebar, reusing the collapsible-state-group pattern from SupplyList. The existing type checkboxes and summary remain unchanged. A new `onCenterSelect` callback bridges to the existing `handleSupplyListCenterSelect` handler for map navigation.

## Architecture Decisions

### Decision: Component structure — single file extension vs extraction

**Choice**: Add new sections inline in `ResourceFilter.tsx` as a single-component evolution.
**Alternatives**: Extract to `CenterListSection.tsx` and `RequestListSection.tsx` sub-components.
**Rationale**: The new sections are tightly coupled to ResourceFilter's props and state (searchQuery, centers, requests). Extraction adds prop-drilling overhead with no reuse benefit — the center-list pattern only exists in SupplyList (different context) and here. If the sections grow past ~150 lines each, extract then.

### Decision: Layout restructure for sticky filters

**Choice**: Change outer container from single scroll to `flex flex-col h-full` with `shrink-0` filter section + `flex-1 overflow-y-auto` content + `shrink-0` summary footer.
**Alternatives**: Keep single scroll container; use CSS `sticky` on filter section.
**Rationale**: Single scroll means users scroll past filters every time. Sticky within overflow container has visual edge-case issues. A flex-split layout keeps filters visible, list scrollable, and summary pinned — matching the tour-guided UX where filters must remain accessible.

### Decision: Request section at bottom

**Choice**: Render requests below the center list, not interleaved.
**Alternatives**: Merge requests into state groups (requests don't have state coords); show requests as a "Pendientes" collapsed group.
**Rationale**: `HelpRequest` has no state grouping — it has lat/lng but is not a permanent entity. Requests are ephemeral (24h TTL). A dedicated section below centers is clearer and avoids implying requests are "centers."

### Decision: Reuse `handleSupplyListCenterSelect` directly

**Choice**: Wire `onCenterSelect` to the same handler SupplyList uses, adding `setSidebarOpen(false)`.
**Alternatives**: Create a new `handleFilterCenterSelect` handler.
**Rationale**: The handler already does exactly what's needed (set selected center, fly map, close source panel). The only delta is closing sidebar instead of SupplyList — handled via the `setSidebarOpen` closure in `SidebarWithTour`.

## Data Flow

```
page.tsx SidebarWithTour
  └── ResourceFilter
        └── onCenterSelect(center)
              └── handleSupplyListCenterSelect(center)  // from useHomePage
                    ├── setSelectedCenterId(center.id)   // opens CenterSheet
                    ├── setFocusCoords({lat, lng})       // flies map
                    └── setSidebarOpen(false)             // closes sidebar (wired in SidebarWithTour)
```

State grouping — local `useMemo`:

```
centers[] + searchQuery
  → filter by type checkboxes (already visible)
  → filter by name match (searchQuery.toLowerCase)
  → groupByState via getStateForCoords()
  → sort alphabetical, unknown last
```

## Component Architecture

```
ResourceFilter (modified)
├── [shrink-0] Filter section (sticky)
│   ├── Close button (existing)
│   ├── LocationSearch (existing)
│   └── Type checkboxes (existing)
├── [flex-1 overflow-y-auto] Scrollable content (NEW structure)
│   ├── Name search input (NEW)
│   │   └── <input> with Search icon, clear button
│   ├── State-grouped center list (NEW)
│   │   └── For each state group:
│   │       ├── Collapsible header (state name + count + chevron)
│   │       └── Cards (if expanded):
│   │           └── Center card
│   │               ├── Type badge (colored dot + ENTITY_CONFIGS label)
│   │               ├── Name (clickable → onCenterSelect)
│   │               ├── Address/state line
│   │               └── "→" map button (onCenterSelect)
│   └── Requests section (NEW)
│       └── Request cards
│           ├── Title
│           ├── Type badge
│           └── Time remaining (24h TTL)
└── [shrink-0] Summary footer (existing)
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `components/filters/ResourceFilter.tsx` | Modify | Add searchQuery state, name search input, state-grouped center list, requests section. Restructure layout for sticky filters. Add `onCenterSelect` prop. |
| `app/page.tsx` | Modify | Pass `onCenterSelect={(c) => { handleSupplyListCenterSelect(c); setSidebarOpen(false); }}` to ResourceFilter in SidebarWithTour |
| `lib/useHomePage.ts` | No change | Reuses existing `handleSupplyListCenterSelect` |

## Interfaces / Contracts

```typescript
// Added to ResourceFilterProps
interface ResourceFilterProps {
  // ... existing props
  onCenterSelect?: (center: EmergencyEntity) => void;
}
```

No new external interfaces. Internal state:

```typescript
const [searchQuery, setSearchQuery] = useState("");
const [expandedStates, setExpandedStates] = useState<Set<string>>(new Set());
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Interaction | Name search filters centers/requests | Type in search input, verify cards filtered client-side |
| Interaction | State group collapse/expand | Click state header, verify cards show/hide |
| Interaction | Center card "→" button | Click, verify onCenterSelect fires with correct center |
| Visual | Layout with sticky filters | Scroll list, verify filter section stays visible at top |
| Visual | Request time remaining renders | Check request cards show relative time (oXh) |

No automated tests — project has no test runner configured (`testing: strict_tdd: false` in config.yaml).

## Migration / Rollout

No migration required. New props (`onCenterSelect`) are optional — existing usage in `page.tsx` must be updated but the component won't break if called without it.

## Open Questions

None.
