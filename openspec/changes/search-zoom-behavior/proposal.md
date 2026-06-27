# Proposal: Search Zoom Behavior

## Intent

When users search for a place in the location picker and select a result, the map centers on those coordinates but does not zoom. Nominatim returns a `boundingbox` in every geocoding response describing the geographic extent of the result (city, street, or POI), but we discard it. This change uses that data to zoom intelligently, improving the UX of finding and verifying locations for refugee aid coordination.

## Scope

### In Scope
- Parse `boundingbox` from Nominatim responses into `GeocodeResult` type
- Add `panTo(lat, lng, zoom?)` and `fitBounds(bounds)` to `MiniMapHandle`
- `fitBounds` when boundingbox available; fall back `panTo` zoom 14 on search
- `panTo` zoom 15 on GPS acquisition
- Remove `map.setView()` from value effect (only update marker)

### Out of Scope
- Changes to `LocationSearch.tsx` (data flows through type unchanged)
- Animated transitions beyond Leaflet defaults
- Storing zoom preferences or history

## Capabilities

### New Capabilities
- `map-interaction`: Programmatic map viewport control (`panTo`, `fitBounds`) exposed through `MiniMapHandle`.

### Modified Capabilities
- None. No existing specs in `openspec/specs/`.

## Approach

1. `lib/geocode.ts`: Add `boundingbox?: [number, number, number, number]` (south, north, west, east) to `GeocodeResult`; parse from Nominatim's `string[4]` array.
2. `MiniMapHandle`: Add `panTo(lat, lng, zoom?)` and `fitBounds(bounds)` via `useImperativeHandle`.
3. Value effect: remove `map.setView()` — marker position only.
4. On mount: if `value` exists, use as initial map center via `map.setView()`.
5. `handleSearchSelect`: if boundingbox → `fitBounds`; else → `panTo` zoom 14.
6. `handleGetCurrentLocation`: after GPS → `panTo` zoom 15.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `lib/geocode.ts` | Modified | Add `boundingbox` field; parse from Nominatim response |
| `components/ui/LocationPicker.tsx` | Modified | New MiniMapHandle methods; updated effects and handlers |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Boundingbox malformed (NaN, out of order) | Low | Defensive parse — skip `fitBounds`, fall back to zoom 14 |
| Breaking change to MiniMapHandle interface | Low | Methods are additive; `getCenter` preserved |

## Rollback Plan

1. Revert `GeocodeResult` — remove `boundingbox` field
2. Revert `MiniMapHandle` — remove `panTo`/`fitBounds`
3. Restore `map.setView()` in the value effect

## Dependencies

- None — pure client-side change, no new packages or APIs

## Success Criteria

- [ ] City-level search result zooms to show full extent via `fitBounds`
- [ ] Point-level result (no boundingbox) zooms to zoom 14
- [ ] GPS acquisition zooms to zoom 15
- [ ] Existing marker update on value change preserved
