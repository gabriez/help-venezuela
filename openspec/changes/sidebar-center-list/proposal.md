# Proposal: sidebar-center-list

## Intent

ResourceFilter currently has type checkboxes and counts but no browsable list of centers. Users must rely on the map to find centers, with no way to see all centers grouped by state, search by name, or navigate directly. This change adds SupplyList-style state-grouped center list and name search to the sidebar filter panel.

## Scope

### In Scope
- State-grouped center list in ResourceFilter (centers grouped by `getStateForCoords`)
- Name search for centers and requests
- "Go to location" button per center
- `onCenterSelect` prop on ResourceFilter
- Preserve existing type checkboxes + summary

### Out of Scope
- Modify SupplyList (right panel) behavior
- Per-center resource filtering (SupplyList's covered/needed chips)
- Replacing the type filter — this ADDS to it

## Capabilities

### New Capabilities
- `center-list-sidebar`: State-grouped center list with name search and map-navigation button, integrated into the ResourceFilter sidebar

### Modified Capabilities
- `resource-filter`: New `onCenterSelect` prop required; new center list section and name search added below the existing type checkboxes

## Approach

1. Add `onCenterSelect?: (center: EmergencyEntity) => void` prop to `ResourceFilter`
2. Add a `searchQuery` state for name search (centers + requests)
3. Import `getStateForCoords` from `@/lib/venezuela-states`
4. Add a new section below the type checkboxes: name search input + state-grouped center list (reusing SupplyList's collapsible-group pattern)
5. Add a separate section for requests (if any) since they have 24h TTL
6. Pass `onCenterSelect` through in page.tsx `SidebarWithTour`
7. UI copy in Spanish per project convention

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `components/filters/ResourceFilter.tsx` | Modified | Add center list, search, new prop |
| `app/page.tsx` | Modified | Pass `onCenterSelect` to `ResourceFilter` |
| `lib/useHomePage.ts` | Modified | Wire `handleSupplyListCenterSelect` or create new handler |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Scroll overflow in sidebar (filters + list) | Med | Use `overflow-y-auto` with max-height sections |
| Duplicate state-grouping logic with SupplyList | Low | Extract shared `groupByState` utility if it grows |
| Performance with many centers | Low | `useMemo` on grouping + search filter |

## Rollback Plan

1. Revert `ResourceFilter.tsx` to remove center list section and `onCenterSelect` prop
2. Revert `page.tsx` and `useHomePage.ts` to remove the prop wiring

## Dependencies

- `@/lib/venezuela-states` (getStateForCoords) — already exists

## Success Criteria

- [ ] ResourceFilter shows centers grouped by state, same collapsible pattern as SupplyList
- [ ] Each center title has a clickable button that flies the map to that center
- [ ] Name search filters both centers and requests in real time
- [ ] Existing type checkboxes and summary remain functional
- [ ] Requests shown in a separate section below the center list
- [ ] SupplyList is unaffected
