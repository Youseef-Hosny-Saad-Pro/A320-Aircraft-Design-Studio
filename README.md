# A320 Modular 3D Aircraft Design Studio

A browser-based **A320-200 conceptual airframe assembly workspace** built with React, TypeScript, Three.js, Zustand, and Tailwind CSS. The aircraft is composed of **123 independent, selectable 3D components** across **9 system categories**—including **58 internal structural assemblies** (skins, spars, ribs, stringers, fuselage frames, floor beams, bulkheads, brackets, and pylon structures)—set inside a daylight sky studio environment with an aerospace **Blue, Gold, Silver, and Emerald Green** interface.

Each part maintains its own procedural `BufferGeometry`, bounding-box pivot, aircraft-datum transform, parent relationship, visibility/installation state, explode vector, connection points, and explicit geometry provenance metadata.

> **Engineering Scope Notice**
> This workspace is a **conceptual, visually representative A320-style airframe** for layout inspection and modular assembly workflows—not a certified engineering model, CAD B-rep definition, or Airbus manufacturing deliverable.

---

## Visual Tour (8 Live Screenshots)

### 1. Studio Workspace & Daytime Sky Viewport
Full isometric A320-200 assembly inside the daytime sky backdrop with HDR sky reflections, left component hierarchy, right reference/properties inspector, and aerospace blue-and-gold HUD bars.

![Studio Workspace Overview](./docs/screenshots/01-studio-overview.png)

### 2. Six-Pane Flight Deck Glazing & Forward Passenger Doors
Refined six-panel cockpit windshield (swept front windshields, stepped-sill sliding windows, and chamfered aft fixed windows) paired with the drooped nose contour and Passenger Door 1L/1R (`0.81 × 1.85 m`) with observation porthole and handle hardware.

![Cockpit Windows and Forward Doors](./docs/screenshots/02-cockpit-nose-doors.png)

### 3. Starboard Doors & Bulk Cargo Door (C3)
Right-hand fuselage view highlighting Forward/Aft Cargo Doors (C1/C2, `1.82 m` width), dual Overwing Emergency Exits (`0.50 × 0.90 m`), Aft Passenger Door 4R, and the Bulk Cargo Door C3 (`0.95 × 0.89 m`, station `26.29 m`) selected with its 3D gizmo and aircraft-datum transform readout.

![Starboard Doors and Bulk Cargo Door](./docs/screenshots/03-starboard-doors-bulk-cargo.png)

### 4. Exploded Assembly Mode
Interactive exploded view separating fuselage sections, wings, empennage, propulsion nacelles, landing gear, doors, and internal structures along part-specific vectors with a live `0–200%` intensity slider.

![Exploded Assembly View](./docs/screenshots/04-exploded-assembly-view.png)

### 5. Structural Cutaway Inspection
Structure cutaway mode ghosts the outer aerodynamic skin and hides exterior covers to reveal internal wing ribs, spars, stringers, fuselage frames, floor beams, pressure bulkheads, and engine fan assemblies.

![Structure Cutaway View](./docs/screenshots/05-structure-cutaway-view.png)

### 6. Fuel, Hazardous Points & Illustrative Exhaust Overlays
Simultaneous visualization of conceptual wing fuel tank zones, cabin/fuselage oxygen, nitrogen, fire-extinguisher, and hydraulic service markers, plus animated jet exhaust plumes with an illustrative temperature/distance HUD and optional synthesized audio.

![Fuel, Hazards, and Exhaust Overlays](./docs/screenshots/06-overlays-fuel-hazards-exhaust.png)

### 7. Section Clipping, 3D Component Labels & Connection Snap
Real-time clipping along Longitudinal (`Z`), Vertical (`Y`), or Lateral (`X`) axes combined with projected 3D component labels and connection-point mating metadata (`Wing root` mating `center_fuselage`).

![Section Clipping and Component Labels](./docs/screenshots/07-section-clip-and-labels.png)

### 8. Assembly Configuration JSON & Binary GLB Export
Export modal supporting browser-local JSON snapshots (`a320-studio/assembly` v1) and binary `.glb` scene interchange that preserves component node names, parent IDs, transforms, nominal bounds, triangle counts, and provenance tiers.

![Export Configuration and Binary GLB Dialog](./docs/screenshots/08-export-glb-json.png)

---

## Reference-Anchored Airframe Specifications

Key exterior envelope, cockpit visibility, and door stations are anchored to **25 reference values** from the *Airbus A320 Aircraft Characteristics — Airport and Maintenance Planning* document (Revision `May 01/23`):

| Feature / Reference | Dimension / Datum | Source Reference |
| --- | --- | --- |
| Overall Aircraft Length | `37.57 m` | Sec. 2-2-0 p. 3 |
| Wingspan (Sharklet) | `35.80 m` | Sec. 2-2-0 p. 4 |
| Fuselage Cross-Section | `3.95 m` wide × `4.14 m` high | Sec. 2-2-0 p. 2 |
| Horizontal Tail Span | `12.45 m` | Sec. 2-2-0 p. 2 |
| Wheelbase / Main-Gear Track | `12.64 m` / `7.59 m` | Sec. 2-2-0 p. 2 |
| Cockpit Eye Clearance (Nominal) | `4.31 m` above ground | Sec. 2-2-0 p. 2 |
| Passenger Doors (1L/1R, 4L/4R) | `0.81 m` W × `1.85 m` H | Sec. 2-7-0 |
| Overwing Emergency Exits (4×) | `0.50 m` W × `0.90 m` H (`+0.50 m` floor sill) | Sec. 2-7-0 |
| Forward & Aft Cargo Doors (C1, C2) | `1.82 m` wide | Sec. 2-7-0 |
| Bulk Cargo Door (C3, RH) | `0.95 m` W × `0.89 m` H at station `26.29 m` | Sec. 2-7-0 |

---

## Core Capabilities

- **Hierarchical Component Tree (123 Parts / 9 Categories)**
  - Categories: *Fuselage (17)*, *Wings (16)*, *Empennage (5)*, *Landing Gear (9)*, *Propulsion (10)*, *Additional Systems (8)*, *Wing Structure (26)*, *Fuselage Structure (22)*, and *Pylon Structure (10)*.
  - Search by name, ID, or system; filter by **All / Installed / Missing**; toggle individual visibility and installation; single-click or `Shift`/`Cmd`/`Ctrl`-click multi-select.
- **Interactive 3D Viewport & Studio Lighting**
  - Orbit, pan, zoom, raycast click picking, hover highlights, 7 camera presets (`ISO`, `FRONT`, `REAR`, `TOP`, `BOTTOM`, `LEFT`, `RIGHT`), isolate-and-frame selection, fullscreen mode, and 3D transform gizmos (`Move`, `Rotate`, `Scale`) with optional connection-point snapping.
  - Display modes: wireframe, global transparency, structural cutaway, axis section clipping, projected 3D labels, fuel/hazard/exhaust overlays, and daytime sky HDR IBL reflections.
- **Properties & Provenance Inspector**
  - Live aircraft-datum `Position (m)`, `Rotation (deg)`, and `Scale` editing; parent/child links; mating connection points; reference envelope summary; and explicit provenance tiers (`Conceptual visual`, `Dimensional CAD`, `Validated engineering`).
- **Project Lifecycle & Validation**
  - Named browser snapshots (New, Save, Open, Duplicate, Delete) backed by guarded `localStorage` with session fallback, full Undo/Redo history, Assembly Validation summary (installation progress & parent-rule checks), JSON import/export, and binary `.glb` export.

---

## Architecture & Module Map

The 3D rendering engine is decoupled from React UI state through a typed Zustand store and modular procedural builders:

| Module | Responsibility |
| --- | --- |
| `src/data/a320Reference.ts` | Reference dimension catalog (`A320_REFERENCE`, `A320_ENVELOPE`) anchored to Airbus A320 AC data |
| `src/data/catalog.ts` & `src/data/structure.ts` | Definitions, hierarchies, explode vectors, connection points, and metadata for all 123 components |
| `src/data/assetRegistry.ts` | GLB replacement manifest seam and LOD/provenance contract (`conceptual`, `dimensional-cad`, `validated-engineering`) |
| `src/engine/geometry.ts` | Parametric fuselage loft (`FUSE_PROFILE`), wing/tail planforms, airfoil sections, and surface quad patch utilities |
| `src/engine/builders.ts` & `src/engine/structureBuilders.ts` | Procedural OML airframe, 6-pane cockpit glazing, doors, propulsion, landing gear, and 58 internal structural builders |
| `src/engine/partGeometry.ts` | Cached `BufferGeometry` construction, bounding-box pivot centering, dimensions, and triangle counting |
| `src/engine/SceneManager.ts` | Three.js WebGL renderer, daytime sky backdrop, HDR PMREM lighting, picking, gizmos, overlays, clipping, and labels |
| `src/engine/exportGlb.ts` | Binary glTF (`.glb`) exporter preserving node hierarchy, transforms, and provenance extras |
| `src/store/useStudioStore.ts` & `src/store/projectStorage.ts` | Reactive assembly state, undo/redo history, parent-rule validation, and snapshot persistence |
| `src/components/*` | `Toolbar`, `ComponentTree`, `Viewport`, `PropertiesPanel`, `StatusBar`, and modal dialogs |

---

## Getting Started

### Prerequisites
- **Node.js** `18+` (or `20+`) and `npm`

### Run Locally

```bash
# Install dependencies
npm install

# Start Vite development server (port 3000)
npm run dev

# Type-check and build production bundle to dist/
npm run build

# Preview production build
npm run preview
```

### Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl / Cmd + Z` | Undo last assembly or transform action |
| `Shift + Ctrl / Cmd + Z` | Redo action |
| `Delete` / `Backspace` | Remove selected components from assembly |
| `Esc` | Clear current selection |

---

## Scope & Engineering Boundaries

- **No Analysis Solvers**: Does not compute FEA stress margins, CFD aerodynamic coefficients, mass/CG envelopes, or structural load paths.
- **Parent-Only Validation**: Assembly validation checks installation completeness and parent-child presence rather than material or airworthiness compatibility.
- **Procedural Geometry Seam**: Bundled components use procedural tessellation (`Conceptual visual` tier) and can be swapped per-ID with authorized CAD/GLB assets via `src/data/assetRegistry.ts`.
