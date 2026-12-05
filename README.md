# CanvaLite (Canvas Studio)

A cross-platform mobile and web graphic design editor built with **Expo (SDK 58)**, **React Native Skia**, **NativeWind (Tailwind CSS)**, and **Zustand**.

Create social posts, stories, thumbnails, and print layouts using layered photos, typography, vector shapes, stickers, creative backgrounds, gesture-driven transforms, local draft persistence, and multi-resolution PNG/JPEG export across **iOS**, **Android**, and **Web**.

---

## Tech Stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| **Framework & Routing** | Expo / Expo Router | `~58.1.1` / `~58.0.34` | File-based navigation (`src/app/`), native & web bundling |
| **UI & Runtime** | React / React Native / RN Web | `19.3.0` / `0.88.1` / `^0.21.4` | Cross-platform UI primitives |
| **Language** | TypeScript | `~6.0.3` | Strict static typing |
| **Canvas Rendering** | `@shopify/react-native-skia` | `2.14.0` | Hardware-accelerated 2D canvas, gradients, shaders, color matrices, blur, offscreen snapshot export |
| **Gestures & Motion** | `react-native-gesture-handler` + `react-native-reanimated` | `~3.3.0` / `4.7.1` | Pan, pinch-zoom, rotation, corner resize handles, press & entrance animations |
| **Styling** | NativeWind + Tailwind CSS | `^4.2.7` / `^3.4.19` | Utility-first styling with `class` dark/light mode |
| **State Management** | Zustand | `^5.1.0` | Canvas layers, 40-step undo/redo history, and theme state |
| **Persistence** | `expo-file-system` + `@react-native-async-storage/async-storage` | `~58.0.16` / `2.2.0` | Local draft documents, copied image assets, theme & API preferences |
| **Media & Export** | `expo-image-picker`, `expo-image-manipulator`, `expo-media-library`, `expo-sharing` | SDK `~58` | Photo import, crop/rotate, gallery save, OS share sheet, Web download |

---

## Architecture

### High-Level Overview

```mermaid
flowchart TD
    Root["RootLayout (src/app/_layout.tsx)"] --> Index["Home / Discover (src/app/index.tsx)"]
    Root --> Studio["Studio & Drafts (src/app/studio.tsx)"]
    Root --> Editor["Editor Route (src/app/editor.tsx)"]

    Editor --> GateNative["EditorGate.tsx (Native)"]
    Editor --> GateWeb["EditorGate.web.tsx (Loads CanvasKit WASM)"]
    GateNative --> Workspace["EditorWorkspace.tsx"]
    GateWeb --> Workspace

    Workspace --> Stage["SkiaCanvasStage.tsx (Skia GPU Canvas)"]
    Workspace --> Gestures["GestureOverlay.tsx (RNGH + Reanimated SharedValues)"]
    Gestures <-->|activeTransform SharedValues| Stage
    Gestures -->|Commit transform| CanvasStore["useCanvasStore.ts (Zustand + 40-step History)"]
    Workspace --> Toolbar["BottomToolbar.tsx + Modals"]
    Toolbar --> CanvasStore
    CanvasStore --> Stage

    Studio <--> Drafts["draftStorage.ts (AsyncStorage + FileSystem)"]
    Workspace --> Drafts
    Workspace --> Export["ExportModal.tsx (1x / 2x / 3x PNG & JPEG)"]
    Root --> Theme["useThemeStore.ts (Dark / Light mode)"]
```

### Core Architectural Patterns

1. **File-Based Routing (`src/app/`)**
   - `_layout.tsx`: Loads `global.css`, hydrates `useThemeStore`, synchronizes NativeWind `colorScheme` (`darkMode: 'class'`), wraps the app in `GestureHandlerRootView` and `SafeAreaProvider`, and mounts the Expo Router `<Stack />`.
   - `index.tsx`: Entry route rendering `DiscoverScreen` for launching quick canvases, importing photos, picking creative aura gradients/backdrops, or starting typography presets.
   - `studio.tsx`: Project hub for choosing canvas presets (`1:1`, `4:5`, `9:16`, `16:9`, `A4`), managing recent drafts (open/delete), and quick-launching elements or shapes.
   - `editor.tsx`: Re-exports `EditorGate` for platform-aware editor loading.

2. **Platform-Specific Skia Gate (`EditorGate`)**
   - **Native (`src/components/editor/EditorGate.tsx`)**: Renders `EditorWorkspace` directly because native Skia bindings are bundled at runtime.
   - **Web (`src/components/editor/EditorGate.web.tsx`)**: Initializes `LoadSkiaWeb({ locateFile: (file) => '/' + file })` against `public/canvaskit.wasm` before dynamically importing `EditorWorkspace`. Displays a minimal spinner during initialization and a retry view if an async chunk fails.

3. **60fps Gesture-to-Skia Pipeline (`GestureOverlay` + `SkiaCanvasStage`)**
   - Drag, pinch, rotation, and corner-handle resizing update Reanimated `SharedValue`s (`activeTransform`: `layerId`, `x`, `y`, `scale`, `rotation`) directly on the UI/worklet thread without triggering full React state re-renders on every frame.
   - Snap-to-center alignment guides appear automatically when a layer crosses the canvas center axis within `SNAP_DISPLAY_THRESHOLD`.
   - When a gesture ends, `commitLayerTransform` persists the final coordinates into `useCanvasStore` and pushes an immutable `HistorySnapshot`.

4. **State & Undo/Redo History (`src/store/useCanvasStore.ts`)**
   - Manages ordered `Layer` items (`image`, `text`, `shape`, `sticker`), `CanvasConfig` (dimensions, solid fill, gradient, pattern, backdrop image), active selection, and `past` / `future` undo/redo stacks (capped at `MAX_HISTORY = 40`).
   - Continuous controls (sliders for opacity, brightness, contrast, saturation, blur, size) use `pushSnapshot` + `updateLayerTransient` so sliding creates a single undo entry rather than flooding history.

5. **Cross-Platform Persistence (`src/utils/draftStorage.ts`)**
   - **Draft Index**: Stored under `@canvas_studio_drafts_v1` in `AsyncStorage`, sorted by `updatedAt`.
   - **Native**: Draft JSON documents live in `Paths.document/canvas-drafts/<draftId>.json`, and imported images are copied into `Paths.document/canvas-assets/` (`persistAssetUri`) so temporary OS cache cleanup never breaks saved projects.
   - **Web**: Full draft documents and PNG thumbnails are persisted in `AsyncStorage` (`@canvas_studio_draft_doc_v1_<draftId>`).

6. **Theme System (`src/store/useThemeStore.ts` + `tailwind.config.js`)**
   - Defaults to classic **Dark** mode (`#0B0D12` background, `#141821` surfaces) with a header **Light / Dark** toggle (`ThemeToggleButton.tsx`) persisted in `AsyncStorage`.
   - Uses NativeWind `dark:` classes (`darkMode: 'class'`) paired with typed `AppThemeColors` tokens where dynamic Skia/SVG/navigation props require hex values.

---

## Project Structure

```text
canvaLite/
├── app.json                      # Expo config, permissions, plugins, schemes
├── babel.config.js               # Babel preset + NativeWind + Reanimated plugins
├── global.css                    # Tailwind CSS entry (@tailwind base/components/utilities)
├── metro.config.js               # Metro bundler + NativeWind CSS interop
├── postcss.config.js             # PostCSS Tailwind configuration
├── tailwind.config.js            # NativeWind preset, darkMode: 'class', custom palette
├── public/
│   └── canvaskit.wasm            # Skia CanvasKit WebAssembly binary for Web export/runtime
└── src/
    ├── app/                      # Expo Router screens
    │   ├── _layout.tsx           # Root Stack, theme hydration, SafeArea & Gesture root
    │   ├── index.tsx             # Home / Discover route handlers
    │   ├── studio.tsx            # Canvas presets, element quick-add & saved drafts
    │   └── editor.tsx            # Editor route entry -> EditorGate
    ├── components/
    │   ├── ExportModal.tsx       # PNG/JPEG export preview, 1x/2x/3x scale, save/share
    │   ├── canvas/
    │   │   ├── GestureOverlay.tsx    # Drag, pinch, rotate, corner resize & snap guides
    │   │   └── SkiaCanvasStage.tsx   # Skia Canvas renderer + offscreen export renderer
    │   ├── editor/
    │   │   ├── BottomToolbar.tsx     # Context-sensitive toolbars for canvas & layer types
    │   │   ├── CropRotateModal.tsx   # Image crop presets & 90° rotation via expo-image-manipulator
    │   │   ├── EditorGate.tsx        # Native workspace loader
    │   │   ├── EditorGate.web.tsx    # Web CanvasKit WASM initializer + workspace lazy loader
    │   │   ├── EditorWorkspace.tsx   # Main editor screen header, stage, undo/redo, modals
    │   │   ├── LayersSheet.tsx       # Layer list, visibility, lock, reorder, delete
    │   │   ├── StickersModal.tsx     # Built-in vector stickers & Tenor/Sticker API search
    │   │   └── TextEditModal.tsx     # Rich text editor modal
    │   └── ui/
    │       ├── AnimatedScalePressable.tsx
    │       ├── AppLogoMark.tsx       # Minimal SVG "C" brand icon & CanvaLite wordmark
    │       └── ThemeToggleButton.tsx # Light / Dark theme switch
    ├── constants/
    │   ├── discoverData.ts       # Home quick-action tiles & social dimension shortcuts
    │   └── theme.ts              # Canvas presets, palettes, gradients, backdrops, fonts, shapes, stickers
    ├── screens/
    │   └── DiscoverScreen.tsx    # Home screen UI
    ├── store/
    │   ├── useCanvasStore.ts     # Canvas, layer, and undo/redo Zustand store
    │   └── useThemeStore.ts      # Dark/Light theme store with AsyncStorage persistence
    ├── types/
    │   └── canvas.ts             # TypeScript models for layers, configs, presets, drafts
    └── utils/
        ├── colorMatrix.ts        # 4x5 Skia color matrices for filters & adjustments
        ├── draftStorage.ts       # Native FileSystem + Web AsyncStorage draft persistence
        └── tenorApi.ts           # Public sticker search & optional Tenor v2 integration
```

---

## Features

- **Canvas Presets**: Instagram Post (`1080×1080`, `1:1`), IG Portrait (`1080×1350`, `4:5`), Story / Reel (`1080×1920`, `9:16`), YouTube Cover (`1280×720`, `16:9`), A4 Print (`1240×1754`), plus Facebook (`1200×630`) quick-start.
- **Creative Backgrounds**: Multi-stop linear gradients, photographic studio backdrops with optional tint overlays, Skia-drawn geometric patterns (`dots`, `grid`, `stripes`, `rings`), and solid color swatches.
- **Photo Editing**: Import from device gallery, crop & rotate (`CropRotateModal`), replace image, apply filter presets (`original`, `vivid`, `mono`, `warm`, `cool`, `fade`), and tune `brightness`, `contrast`, `saturation`, `blur`, and `opacity`.
- **Typography**: 10 font options (`System`, `Serif`, `Monospace`, `Condensed`, `Rounded`, `Display`, `Script`, `Editorial`, `Geometric`, `Slab`), 6 style presets, bold/italic/underline/uppercase, alignment, letter spacing, drop shadow, and highlight pill backgrounds.
- **Shapes & Vector Elements**: 15 vector shapes (`rectangle`, `roundedRect`, `circle`, `triangle`, `star`, `pill`, `diamond`, `hexagon`, `pentagon`, `octagon`, `heart`, `arrowRight`, `speechBubble`, `arch`, `ring`) with fill, stroke, stroke width, and corner radius controls.
- **Stickers & Badges**: 29 built-in vector badges/icons (`filled`, `outline`, `soft` variants) plus searchable remote stickers (`stickerapi.sbs` and optional Tenor API key).
- **Layer Management**: Z-index ordering, visibility toggle, layer lock, duplicate, delete, and multi-handle direct canvas manipulation.
- **Export**: Live snapshot preview, `PNG` or `JPEG` encoding, `1x` / `2x` / `3x` resolution multipliers, save to device gallery (`MediaLibrary`), native share sheet (`Sharing`), and direct browser download on Web.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22.13.0` (LTS recommended)
- **npm** (or Bun)
- **Expo Go** on iOS/Android for quick mobile testing, or a native development build (`npx expo run:ios` / `npx expo run:android`) for full custom native builds

### Installation

```bash
npm install
```

### Optional Environment Variables

To enable Tenor GIF/sticker search in the Stickers modal (optional — built-in stickers and public sticker search work without a key), create a `.env` file in the project root:

```env
EXPO_PUBLIC_TENOR_API_KEY=your_tenor_v2_api_key
```

*(Users can also enter and save a Tenor API key directly inside the Stickers modal.)*

---

## Running the App

```bash
# Start Expo Metro dev server (choose iOS, Android, or Web)
npm start

# Clear Metro cache if needed after config or chunk changes
npx expo start -c

# Launch directly on a target platform
npm run web
npm run android
npm run ios
```

### Quality Checks

Run lint and TypeScript typechecking before committing changes:

```bash
npm run lint         # runs: expo lint
npx tsc --noEmit     # TypeScript typecheck
```

To verify a static Web production bundle:

```bash
npx expo export --platform web
```

---

## Usage Guide

1. **Home Screen (`DiscoverScreen`)**:
   - Use **+ Create** or pick a quick platform size (**Facebook**, **Youtube**, **Instagram**) to open a fresh canvas.
   - Tap **Studio / Elements**, **Fonts**, **Images**, or **Stickers** to jump directly into that workflow.
   - Select any **Creative Background** gradient or studio **Backdrop** card to start a canvas pre-styled with that theme.
   - Switch between **Dark** and **Light** themes anytime using the toggle button in the top-right header.
2. **Studio (`studio.tsx`)**:
   - Browse recent saved drafts (with thumbnails, dimensions, and delete actions) or pick from standard aspect-ratio presets and quick element shortcuts.
3. **Editor (`EditorWorkspace.tsx`)**:
   - Tap layers on the canvas to drag, pinch, rotate, or drag corner handles to resize.
   - Double-tap a text layer to edit copy, or use the context-aware bottom toolbar to style fonts, colors, shapes, filters, adjustments, or backgrounds.
   - Use the top bar to **Undo/Redo**, open the **Layers** sheet, **Save Draft**, or open **Export** to save/share in `1x`, `2x`, or `3x` resolution.

---

## License

See [LICENSE](LICENSE) for license details.
