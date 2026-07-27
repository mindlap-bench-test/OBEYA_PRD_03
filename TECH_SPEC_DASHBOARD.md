# Centralized Monitoring Dashboard — Technical Spec

## Summary

Build a React-based monitoring dashboard that displays all switches organized by Building→Floor→Zone→Switch hierarchy, with per-switch operational metrics and comprehensive filtering. The dashboard will consume aggregated switch data from story #12 and provide admin users with centralized visibility and sync controls.

## Current State

- Repo is empty (greenfield)
- Story #12 (data collection/aggregation) is a dependency but not yet implemented
- No UI framework or component library yet in place

## Implementation Approach

**Foundation first:** establish a basic Next.js/React project structure with TypeScript, Tailwind CSS, and core data/types. Build dashboard as a client-side component tree that consumes a well-defined data API (which story #12 will provide). Use mock data initially to allow dashboard UI development to proceed in parallel with backend work.

**Key constraints:**
- Story #12 will provide the aggregated data via an API shape we define here (as an interface)
- The dashboard filters all dimensions: Building, Floor, Zone, Date range, Switch type, Deviation status, Online/Offline
- Must support hierarchical drilling (expand/collapse building → floor → zone)
- Sync Now button triggers manual refresh and shows sync history

## File Changes

### `package.json` [NEW]
- Purpose: project root, npm dependencies
- Content: Next.js, React, TypeScript, Tailwind CSS, and supporting libraries

### `tsconfig.json` [NEW]
- Purpose: TypeScript configuration
- Content: strict mode, paths, React JSX support

### `next.config.js` [NEW]
- Purpose: Next.js configuration
- Content: basic setup, no special config needed initially

### `tailwind.config.js` [NEW]
- Purpose: Tailwind CSS theming
- Content: default theme, dark mode off initially

### `src/types/index.ts` [NEW]
- Purpose: Core domain types
- Content:
  - `Building`: {id, name}
  - `Floor`: {id, buildingId, name, order}
  - `Zone`: {id, floorId, name, order}
  - `Switch`: {id, zoneId, name, type, currentStatus, lastOperatedTime, operationCount, totalONDuration, connectivityStatus}
  - `SyncEvent`: {id, timestamp, status, switchesUpdated}
  - `DashboardFilter`: {buildingId?, floorId?, zoneId?, dateRange?, switchType?, deviationStatus?, onlineOffline?}

### `src/data/mockData.ts` [NEW]
- Purpose: Mock switch hierarchy and sync history for initial development
- Content:
  - 3 sample buildings with 2-3 floors each
  - 2-3 zones per floor
  - 3-5 switches per zone
  - Mock operational metrics (status, times, counts, durations)
  - Mock sync history (last 5 sync events)
  - Deterministic but realistic data

### `src/hooks/useDashboardFilters.ts` [NEW]
- Purpose: Filter state management and application logic
- Content:
  - `DashboardFilter` state
  - `setFilter(field, value)` to update filter
  - `clearFilters()` to reset
  - Export current filter for use by dashboard

### `src/hooks/useAggregatedData.ts` [NEW]
- Purpose: Data fetching and mock data provisioning
- Content:
  - Hook that will eventually fetch from story #12's API
  - For now, returns mock data from `mockData.ts`
  - Signature: `useAggregatedData(): { building[], syncHistory[], loading, error }`

### `src/components/DashboardLayout.tsx` [NEW]
- Purpose: Top-level dashboard container
- Content:
  - Header with Obeya branding, "Sync Now" button, sync status indicator
  - Sidebar or toolbar with filter UI
  - Main content area with hierarchy tree
  - Overall layout structure (flex/grid)

### `src/components/FilterBar.tsx` [NEW]
- Purpose: Filter input controls
- Content:
  - Dropdowns/inputs for: Building, Floor, Zone
  - Date-range picker
  - Switch-type filter (multiselect or dropdown)
  - Deviation-status filter (All, Deviations Only)
  - Online/Offline status filter
  - "Apply" / "Clear Filters" buttons
  - Shows current filter state

### `src/components/HierarchyTree.tsx` [NEW]
- Purpose: Building→Floor→Zone→Switch hierarchy display
- Content:
  - Recursive/nested component structure
  - Buildings are top-level expandable rows
  - Floors expand within building
  - Zones expand within floor
  - Switches are leaf rows with all operational fields
  - Each level has expand/collapse toggle
  - Applies current filter to what's visible

### `src/components/SwitchRow.tsx` [NEW]
- Purpose: Single switch display row
- Content:
  - Displays: Name, Current Status (visual badge: ON/OFF), Last Operated Time, Operation Count, Total ON Duration, Connectivity Status
  - Consistent column alignment with hierarchy
  - Color-coding for status (ON=green, OFF=gray, Offline=red)
  - Responsive layout

### `src/components/SyncPanel.tsx` [NEW]
- Purpose: Sync Now UI and history
- Content:
  - "Sync Now" button (clickable, shows loading state)
  - Displays last sync timestamp
  - Shows sync history: list of last 5-10 sync events (timestamp, number of switches updated, status)
  - Visual indicator if sync is in progress

### `src/pages/dashboard.tsx` [NEW]
- Purpose: Dashboard page (Next.js page)
- Content:
  - Imports and composes DashboardLayout, FilterBar, HierarchyTree, SyncPanel
  - Calls useAggregatedData and useDashboardFilters hooks
  - Passes data and filter state down to child components
  - Handles "Sync Now" click by calling story #12's sync endpoint (mock for now)

### `src/pages/_app.tsx` [NEW]
- Purpose: Next.js app wrapper
- Content: Tailwind globals, layout wrapper if needed

### `src/styles/globals.css` [NEW]
- Purpose: Global Tailwind styles
- Content: Basic CSS setup

## Contract Changes

**Data API (from story #12):**
The dashboard expects story #12 to provide:

1. **GET /api/aggregated-switches** — returns all switches with current state:
   ```json
   {
     "buildings": [{
       "id": "b1",
       "name": "Building A",
       "floors": [{
         "id": "f1",
         "name": "Floor 1",
         "zones": [{
           "id": "z1",
           "name": "Zone A",
           "switches": [{
             "id": "sw1",
             "name": "Switch 1",
             "type": "outlet|light|...",
             "currentStatus": "ON|OFF",
             "lastOperatedTime": "2026-07-27T14:30:00Z",
             "operationCount": 45,
             "totalONDuration": 3600000,
             "connectivityStatus": "online|offline"
           }]
         }]
       }]
     }]
   }
   ```

2. **GET /api/sync-history** — returns list of recent sync events:
   ```json
   {
     "events": [{
       "id": "sync1",
       "timestamp": "2026-07-27T14:30:00Z",
       "status": "success|failed",
       "switchesUpdated": 87
     }]
   }
   ```

3. **POST /api/sync-now** — triggers manual sync (returns immediately):
   ```json
   {
     "syncId": "sync123",
     "status": "started|already_running"
   }
   ```

**Dashboard Filter Shape:**
```typescript
interface DashboardFilter {
  buildingId?: string;
  floorId?: string;
  zoneId?: string;
  dateRange?: { start: Date; end: Date };
  switchType?: string[];
  deviationStatus?: "all" | "deviations_only";
  onlineOffline?: "all" | "online_only" | "offline_only";
}
```

## Test Impact

- Mock data layer allows component-level testing without backend
- UI component tests: hierarchy rendering, filter application, status display
- Hook tests: filter state management, data shape transformation
- Integration test: full dashboard flow with mock data
- Acceptance test: manual QA of hierarchy, filters, sync button with mock data

## Blast Radius

- **Minimal initial blast radius:** dashboard is a new surface, doesn't modify story #12's data layer
- **Integration point:** story #12's API endpoints must match the contract defined above
- **Regression surface:** none — new feature, no existing code modified

## Shared Code Impact

- `src/types/index.ts` is shared — story #12 will likely import Switch/Building/Floor/Zone types from here
- Both stories should use the same type definitions to ensure compatibility

## Risks And Edge Cases

1. **Story #12 delay:** if story #12 is not complete when this dashboard is done, the dashboard will ship with mock data and need a simple API-swap when story #12 lands. Mitigated by clear interface contract above.
2. **Filtering edge cases:** if user filters by floor before building, UI must handle orphaned filters gracefully (show nothing or reset dependent filter).
3. **Large hierarchies:** displaying 18 buildings × many floors/zones/switches could cause performance issues. Mitigated by lazy-loading sub-levels (expand on demand) and pagination if needed (out of scope for now, but architecture should allow it).
4. **Sync race conditions:** if two Sync Now clicks fire simultaneously, API should handle idempotently (story #12 concern).

## Assumptions And Open Questions

1. **Switch type values:** assume story #12 provides a fixed set of switch types (e.g., outlet, light, etc.). Dashboard filters by these; exact list TBD by story #12.
2. **Deviation status calculation:** assumes story #12 computes whether a switch is in deviation; dashboard only displays the flag, does not calculate it.
3. **Date range filtering:** for now, filtering by date range will be stub UI (selector present, not applied to data). Story #14 will likely implement operation-count tracking and deviation detection; once that's available, date filtering can target operations within that range.
4. **Sync history retention:** how many sync events to show (currently UI hardcodes last 5-10)? TBD.

## References

### Source Files
- None (greenfield)

### Files Being Changed
- `package.json` — dependencies
- `tsconfig.json` — TypeScript setup
- `next.config.js` — Next.js setup
- `tailwind.config.js` — Tailwind setup
- `src/types/index.ts` — shared domain types
- `src/data/mockData.ts` — mock data for dev/testing
- `src/hooks/useDashboardFilters.ts` — filter state
- `src/hooks/useAggregatedData.ts` — data fetching
- `src/components/DashboardLayout.tsx` — top-level layout
- `src/components/FilterBar.tsx` — filter controls
- `src/components/HierarchyTree.tsx` — hierarchy display
- `src/components/SwitchRow.tsx` — switch row display
- `src/components/SyncPanel.tsx` — sync UI
- `src/pages/dashboard.tsx` — page
- `src/pages/_app.tsx` — app wrapper
- `src/styles/globals.css` — globals

### Skills
- **Implement:** follow this spec precisely; edit exactly these files, no exploration beyond the spec

### Linked Artifacts
- Story #12 (data collection) — provides aggregated data API
- Story #14 (operation tracking) — will extend dashboard with deviation/operation-count features
- PRD section 5.1–5.4 — dashboard feature requirements
