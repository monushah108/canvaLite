import { create } from 'zustand';
import { SHAPE_OPTIONS, STICKER_CATALOG } from '@/constants/theme';
import type {
  BackgroundGradient,
  BackgroundPattern,
  CanvasConfig,
  CanvasState,
  DraftDocument,
  FilterPreset,
  HistorySnapshot,
  ImageAdjustments,
  ImageLayer,
  InstagramTemplate,
  Layer,
  LayerAlignAction,
  ShapeLayer,
  ShapeType,
  StickerId,
  StickerLayer,
  TextLayer,
} from '@/types/canvas';

const MAX_HISTORY = 40;

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 1,
  saturation: 1,
  blur: 0,
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function cloneSnapshot(state: CanvasState): HistorySnapshot {
  return {
    layers: state.layers.map((layer) =>
      layer.type === 'image'
        ? { ...layer, adjustments: { ...layer.adjustments } }
        : { ...layer }
    ),
    canvasConfig: {
      ...state.canvasConfig,
      backgroundGradient: state.canvasConfig.backgroundGradient
        ? { ...state.canvasConfig.backgroundGradient, colors: [...state.canvasConfig.backgroundGradient.colors] }
        : null,
    },
    selectedLayerId: state.selectedLayerId,
  };
}

function normalizeZIndices(layers: Layer[]): Layer[] {
  const sorted = [...layers].sort((a, b) => a.zIndex - b.zIndex);
  return sorted.map((layer, index) => ({ ...layer, zIndex: index }));
}

function pushHistory(state: CanvasState): HistorySnapshot[] {
  const nextPast = [...state.past, cloneSnapshot(state)];
  if (nextPast.length > MAX_HISTORY) {
    return nextPast.slice(nextPast.length - MAX_HISTORY);
  }
  return nextPast;
}

interface AddImageParams {
  uri: string;
  naturalWidth: number;
  naturalHeight: number;
  name?: string;
}

interface AddTextParams {
  text?: string;
}

interface AddShapeParams {
  shapeType: ShapeType;
  fillColor?: string;
}

interface AddStickerParams {
  stickerId: StickerId;
}

export interface CanvasActions {
  initNewCanvas: (config: CanvasConfig, title?: string, initialImage?: AddImageParams) => void;
  initFromTemplate: (template: InstagramTemplate) => void;
  loadDraft: (draft: DraftDocument) => void;
  setDraftMeta: (draftId: string, title: string) => void;

  selectLayer: (id: string | null) => void;
  addImageLayer: (params: AddImageParams) => string;
  addTextLayer: (params?: AddTextParams) => string;
  addShapeLayer: (params: AddShapeParams) => string;
  addStickerLayer: (params: AddStickerParams) => string;

  /** Updates a layer without pushing history (for continuous sliders, paired with pushSnapshot) */
  updateLayerTransient: (id: string, patch: Partial<Layer>) => void;
  /** Commits a snapshot before continuous edits */
  pushSnapshot: () => void;
  /** Updates a layer and records an undo snapshot */
  updateLayer: (id: string, patch: Partial<Layer>) => void;
  updateImageAdjustments: (
    id: string,
    patch: Partial<ImageAdjustments>,
    recordHistory?: boolean
  ) => void;
  setImageFilter: (id: string, filter: FilterPreset) => void;
  replaceImageSource: (id: string, uri: string, naturalWidth: number, naturalHeight: number) => void;

  commitLayerTransform: (
    id: string,
    transform: { x: number; y: number; scale: number; rotation: number }
  ) => void;

  duplicateLayer: (id: string) => string | null;
  deleteLayer: (id: string) => void;
  toggleLayerVisibility: (id: string) => void;
  toggleLayerLock: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  alignLayer: (id: string, action: LayerAlignAction) => void;
  resizeCanvas: (width: number, height: number, scaleLayers?: boolean) => void;

  setBackgroundColor: (color: string) => void;
  setBackgroundGradient: (gradient: BackgroundGradient | null) => void;
  setBackgroundPattern: (pattern: BackgroundPattern) => void;
  setBackgroundImage: (imageUri: string | null, overlayColor?: string | null) => void;
  undo: () => void;
  redo: () => void;
}

export type CanvasStore = CanvasState & CanvasActions;

export const useCanvasStore = create<CanvasStore>((set, get) => ({
  draftId: null,
  draftTitle: 'Untitled Design',
  layers: [],
  selectedLayerId: null,
  canvasConfig: {
    width: 1080,
    height: 1080,
    backgroundColor: '#FFFFFF',
    backgroundGradient: null,
    backgroundPattern: 'none',
  },
  past: [],
  future: [],

  initNewCanvas: (config, title = 'Untitled Design', initialImage) => {
    const draftId = createId('draft');
    const layers: Layer[] = [];
    let selectedLayerId: string | null = null;

    if (initialImage) {
      const ratio = initialImage.naturalWidth / Math.max(1, initialImage.naturalHeight);
      let fitWidth = config.width;
      let fitHeight = fitWidth / ratio;
      if (fitHeight > config.height) {
        fitHeight = config.height;
        fitWidth = fitHeight * ratio;
      }

      const imgLayer: ImageLayer = {
        id: createId('img'),
        type: 'image',
        name: initialImage.name ?? 'Photo',
        uri: initialImage.uri,
        naturalWidth: initialImage.naturalWidth,
        naturalHeight: initialImage.naturalHeight,
        x: config.width / 2,
        y: config.height / 2,
        width: fitWidth,
        height: fitHeight,
        scale: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 0,
        filter: 'original',
        adjustments: { ...DEFAULT_ADJUSTMENTS },
      };
      layers.push(imgLayer);
      selectedLayerId = imgLayer.id;
    }

    set({
      draftId,
      draftTitle: title,
      canvasConfig: {
        backgroundGradient: null,
        backgroundPattern: 'none',
        ...config,
      },
      layers,
      selectedLayerId,
      past: [],
      future: [],
    });
  },

  initFromTemplate: (template) => {
    const draftId = createId('draft');
    const hydratedLayers: Layer[] = template.layers.map((layer) => ({
      ...layer,
      id: createId(layer.type),
    })) as Layer[];

    set({
      draftId,
      draftTitle: template.title,
      canvasConfig: {
        ...template.canvasConfig,
        backgroundGradient: template.canvasConfig.backgroundGradient
          ? {
              ...template.canvasConfig.backgroundGradient,
              colors: [...template.canvasConfig.backgroundGradient.colors],
            }
          : null,
        backgroundPattern: template.canvasConfig.backgroundPattern ?? 'none',
      },
      layers: normalizeZIndices(hydratedLayers),
      selectedLayerId: null,
      past: [],
      future: [],
    });
  },

  loadDraft: (draft) => {
    set({
      draftId: draft.id,
      draftTitle: draft.title,
      canvasConfig: {
        backgroundGradient: null,
        backgroundPattern: 'none',
        ...draft.canvasConfig,
      },
      layers: normalizeZIndices(draft.layers),
      selectedLayerId: null,
      past: [],
      future: [],
    });
  },

  setDraftMeta: (draftId, title) => {
    set({ draftId, draftTitle: title });
  },

  selectLayer: (id) => {
    const target = id ? get().layers.find((l) => l.id === id) : null;
    if (target && target.locked) {
      return;
    }
    set({ selectedLayerId: id });
  },

  addImageLayer: ({ uri, naturalWidth, naturalHeight, name }) => {
    const state = get();
    const { width: cw, height: ch } = state.canvasConfig;
    const ratio = naturalWidth / Math.max(1, naturalHeight);
    const maxW = cw * 0.72;
    const maxH = ch * 0.72;

    let layerW = maxW;
    let layerH = layerW / ratio;
    if (layerH > maxH) {
      layerH = maxH;
      layerW = layerH * ratio;
    }

    const id = createId('img');
    const newLayer: ImageLayer = {
      id,
      type: 'image',
      name: name ?? `Photo ${state.layers.filter((l) => l.type === 'image').length + 1}`,
      uri,
      naturalWidth,
      naturalHeight,
      x: cw / 2,
      y: ch / 2,
      width: Math.round(layerW),
      height: Math.round(layerH),
      scale: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: state.layers.length,
      filter: 'original',
      adjustments: { ...DEFAULT_ADJUSTMENTS },
    };

    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices([...state.layers, newLayer]),
      selectedLayerId: id,
    });
    return id;
  },

  addTextLayer: (params) => {
    const state = get();
    const { width: cw, height: ch } = state.canvasConfig;
    const baseSize = Math.round(Math.min(cw, ch) * 0.075);
    const boxWidth = Math.round(cw * 0.72);
    const boxHeight = Math.round(baseSize * 2.4);

    const id = createId('txt');
    const isDarkBg =
      state.canvasConfig.backgroundColor === '#111827' ||
      state.canvasConfig.backgroundGradient?.id === 'midnight-ink';

    const newLayer: TextLayer = {
      id,
      type: 'text',
      name: `Text ${state.layers.filter((l) => l.type === 'text').length + 1}`,
      text: params?.text ?? 'Double tap to edit',
      fontSize: Math.max(28, baseSize),
      fontFamily: 'Nunito',
      color: isDarkBg ? '#FFFFFF' : '#111827',
      textAlign: 'center',
      bold: false,
      italic: false,
      underline: false,
      uppercase: false,
      letterSpacing: 0,
      textShadow: false,
      backgroundHighlight: null,
      x: cw / 2,
      y: ch / 2,
      width: boxWidth,
      height: boxHeight,
      scale: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: state.layers.length,
    };

    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices([...state.layers, newLayer]),
      selectedLayerId: id,
    });
    return id;
  },

  addShapeLayer: ({ shapeType, fillColor }) => {
    const state = get();
    const { width: cw, height: ch } = state.canvasConfig;
    const size = Math.round(Math.min(cw, ch) * 0.34);
    const isWide =
      shapeType === 'pill' || shapeType === 'arrowRight' || shapeType === 'speechBubble';
    const width = isWide ? Math.round(size * 1.48) : size;
    const height =
      shapeType === 'pill'
        ? Math.round(size * 0.55)
        : shapeType === 'arrowRight' || shapeType === 'speechBubble'
          ? Math.round(size * 0.85)
          : size;
    const isRing = shapeType === 'ring';
    const optionColor =
      fillColor ??
      SHAPE_OPTIONS.find((item) => item.id === shapeType)?.defaultColor ??
      '#111827';

    const id = createId('shp');
    const newLayer: ShapeLayer = {
      id,
      type: 'shape',
      name: shapeType.charAt(0).toUpperCase() + shapeType.slice(1),
      shapeType,
      fillColor: isRing ? 'transparent' : optionColor,
      strokeColor: isRing ? optionColor : '#111827',
      strokeWidth: isRing ? 14 : 0,
      cornerRadius:
        shapeType === 'roundedRect' || shapeType === 'speechBubble'
          ? Math.round(size * 0.16)
          : 0,
      x: cw / 2,
      y: ch / 2,
      width,
      height,
      scale: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: state.layers.length,
    };

    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices([...state.layers, newLayer]),
      selectedLayerId: id,
    });
    return id;
  },

  addStickerLayer: ({ stickerId }) => {
    const state = get();
    const { width: cw, height: ch } = state.canvasConfig;
    const item = STICKER_CATALOG.find((s) => s.id === stickerId) ?? STICKER_CATALOG[0];
    const minEdge = Math.min(cw, ch);

    const isBadge = item.kind === 'badge';
    const width = isBadge ? Math.round(minEdge * 0.34) : Math.round(minEdge * 0.14);
    const height = isBadge ? Math.round(minEdge * 0.095) : Math.round(minEdge * 0.14);

    const id = createId('stk');
    const newLayer: StickerLayer = {
      id,
      type: 'sticker',
      name: item.name,
      stickerId: item.id,
      label: item.label,
      color: item.defaultColor,
      variant: 'filled',
      x: cw / 2,
      y: ch / 2,
      width,
      height,
      scale: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: state.layers.length,
    };

    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices([...state.layers, newLayer]),
      selectedLayerId: id,
    });
    return id;
  },

  pushSnapshot: () => {
    const state = get();
    set({
      past: pushHistory(state),
      future: [],
    });
  },

  updateLayerTransient: (id, patch) => {
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? ({ ...layer, ...patch } as Layer) : layer
      ),
    }));
  },

  updateLayer: (id, patch) => {
    const state = get();
    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((layer) =>
        layer.id === id ? ({ ...layer, ...patch } as Layer) : layer
      ),
    });
  },

  updateImageAdjustments: (id, patch, recordHistory = false) => {
    const state = get();
    const updater = (layer: Layer): Layer => {
      if (layer.id !== id || layer.type !== 'image') return layer;
      return {
        ...layer,
        adjustments: {
          ...layer.adjustments,
          ...patch,
        },
      };
    };

    if (recordHistory) {
      set({
        past: pushHistory(state),
        future: [],
        layers: state.layers.map(updater),
      });
    } else {
      set({
        layers: state.layers.map(updater),
      });
    }
  },

  setImageFilter: (id, filter) => {
    const state = get();
    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((layer) =>
        layer.id === id && layer.type === 'image' ? { ...layer, filter } : layer
      ),
    });
  },

  replaceImageSource: (id, uri, naturalWidth, naturalHeight) => {
    const state = get();
    const target = state.layers.find((l) => l.id === id);
    if (!target || target.type !== 'image') return;

    const ratio = naturalWidth / Math.max(1, naturalHeight);
    const nextHeight = Math.round(target.width / ratio);

    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((layer) =>
        layer.id === id && layer.type === 'image'
          ? {
              ...layer,
              uri,
              naturalWidth,
              naturalHeight,
              height: Math.max(40, nextHeight),
            }
          : layer
      ),
    });
  },

  commitLayerTransform: (id, transform) => {
    const state = get();
    const target = state.layers.find((l) => l.id === id);
    if (!target) return;

    const unchanged =
      Math.abs(target.x - transform.x) < 0.01 &&
      Math.abs(target.y - transform.y) < 0.01 &&
      Math.abs(target.scale - transform.scale) < 0.001 &&
      Math.abs(target.rotation - transform.rotation) < 0.001;

    if (unchanged) return;

    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, ...transform } : layer
      ),
    });
  },

  duplicateLayer: (id) => {
    const state = get();
    const source = state.layers.find((l) => l.id === id);
    if (!source) return null;

    const newId = createId(source.type);
    const offset = Math.round(Math.min(state.canvasConfig.width, state.canvasConfig.height) * 0.04);

    const copy: Layer =
      source.type === 'image'
        ? {
            ...source,
            id: newId,
            name: `${source.name} Copy`,
            x: source.x + offset,
            y: source.y + offset,
            zIndex: state.layers.length,
            locked: false,
            adjustments: { ...source.adjustments },
          }
        : {
            ...source,
            id: newId,
            name: `${source.name} Copy`,
            x: source.x + offset,
            y: source.y + offset,
            zIndex: state.layers.length,
            locked: false,
          };

    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices([...state.layers, copy]),
      selectedLayerId: newId,
    });
    return newId;
  },

  deleteLayer: (id) => {
    const state = get();
    const remaining = state.layers.filter((l) => l.id !== id);
    set({
      past: pushHistory(state),
      future: [],
      layers: normalizeZIndices(remaining),
      selectedLayerId: state.selectedLayerId === id ? null : state.selectedLayerId,
    });
  },

  toggleLayerVisibility: (id) => {
    const state = get();
    const target = state.layers.find((l) => l.id === id);
    if (!target) return;
    const nextVisible = !target.visible;
    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((l) => (l.id === id ? { ...l, visible: nextVisible } : l)),
      selectedLayerId: !nextVisible && state.selectedLayerId === id ? null : state.selectedLayerId,
    });
  },

  toggleLayerLock: (id) => {
    const state = get();
    const target = state.layers.find((l) => l.id === id);
    if (!target) return;
    const nextLocked = !target.locked;
    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((l) => (l.id === id ? { ...l, locked: nextLocked } : l)),
      selectedLayerId: nextLocked && state.selectedLayerId === id ? null : state.selectedLayerId,
    });
  },

  bringForward: (id) => {
    const state = get();
    const sorted = normalizeZIndices(state.layers);
    const idx = sorted.findIndex((l) => l.id === id);
    if (idx < 0 || idx === sorted.length - 1) return;

    const swapped = [...sorted];
    const current = swapped[idx];
    const above = swapped[idx + 1];
    swapped[idx] = { ...above, zIndex: idx };
    swapped[idx + 1] = { ...current, zIndex: idx + 1 };

    set({
      past: pushHistory(state),
      future: [],
      layers: swapped,
    });
  },

  sendBackward: (id) => {
    const state = get();
    const sorted = normalizeZIndices(state.layers);
    const idx = sorted.findIndex((l) => l.id === id);
    if (idx <= 0) return;

    const swapped = [...sorted];
    const current = swapped[idx];
    const below = swapped[idx - 1];
    swapped[idx - 1] = { ...current, zIndex: idx - 1 };
    swapped[idx] = { ...below, zIndex: idx };

    set({
      past: pushHistory(state),
      future: [],
      layers: swapped,
    });
  },

  bringToFront: (id) => {
    const state = get();
    const sorted = normalizeZIndices(state.layers);
    const target = sorted.find((l) => l.id === id);
    if (!target) return;
    const reordered = [...sorted.filter((l) => l.id !== id), target];
    set({
      past: pushHistory(state),
      future: [],
      layers: reordered.map((l, index) => ({ ...l, zIndex: index })),
    });
  },

  sendToBack: (id) => {
    const state = get();
    const sorted = normalizeZIndices(state.layers);
    const target = sorted.find((l) => l.id === id);
    if (!target) return;
    const reordered = [target, ...sorted.filter((l) => l.id !== id)];
    set({
      past: pushHistory(state),
      future: [],
      layers: reordered.map((l, index) => ({ ...l, zIndex: index })),
    });
  },

  alignLayer: (id, action) => {
    const state = get();
    const target = state.layers.find((l) => l.id === id);
    if (!target) return;

    const { width: cw, height: ch } = state.canvasConfig;
    const halfW = (target.width * target.scale) / 2;
    const halfH = (target.height * target.scale) / 2;

    let nextX = target.x;
    let nextY = target.y;

    if (action === 'left') nextX = halfW;
    else if (action === 'centerH') nextX = cw / 2;
    else if (action === 'right') nextX = cw - halfW;
    else if (action === 'top') nextY = halfH;
    else if (action === 'centerV') nextY = ch / 2;
    else if (action === 'bottom') nextY = ch - halfH;
    else if (action === 'centerBoth') {
      nextX = cw / 2;
      nextY = ch / 2;
    }

    if (Math.abs(nextX - target.x) < 0.5 && Math.abs(nextY - target.y) < 0.5) {
      return;
    }

    set({
      past: pushHistory(state),
      future: [],
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, x: nextX, y: nextY } : layer
      ),
    });
  },

  resizeCanvas: (nextWidth, nextHeight, scaleLayers = true) => {
    const state = get();
    const width = Math.min(4096, Math.max(200, Math.round(nextWidth)));
    const height = Math.min(4096, Math.max(200, Math.round(nextHeight)));
    const prevW = state.canvasConfig.width;
    const prevH = state.canvasConfig.height;

    if (width === prevW && height === prevH) return;

    const uniformScale = Math.min(width / prevW, height / prevH);
    const updatedLayers: Layer[] = scaleLayers
      ? state.layers.map((layer) => {
          const basePatch = {
            x: width / 2 + (layer.x - prevW / 2) * uniformScale,
            y: height / 2 + (layer.y - prevH / 2) * uniformScale,
            width: Math.max(24, Math.round(layer.width * uniformScale)),
            height: Math.max(24, Math.round(layer.height * uniformScale)),
          };
          if (layer.type === 'text') {
            return {
              ...layer,
              ...basePatch,
              fontSize: Math.max(14, Math.round(layer.fontSize * uniformScale)),
            };
          }
          if (layer.type === 'shape') {
            return {
              ...layer,
              ...basePatch,
              strokeWidth: Math.round(layer.strokeWidth * uniformScale),
              cornerRadius: Math.round(layer.cornerRadius * uniformScale),
            };
          }
          if (layer.type === 'image') {
            return {
              ...layer,
              ...basePatch,
              borderWidth: layer.borderWidth
                ? Math.max(1, Math.round(layer.borderWidth * uniformScale))
                : layer.borderWidth,
            };
          }
          return { ...layer, ...basePatch };
        })
      : state.layers.map((layer) => ({
          ...layer,
          x: width / 2 + (layer.x - prevW / 2),
          y: height / 2 + (layer.y - prevH / 2),
        }));

    set({
      past: pushHistory(state),
      future: [],
      canvasConfig: {
        ...state.canvasConfig,
        width,
        height,
      },
      layers: updatedLayers,
    });
  },

  setBackgroundColor: (color) => {
    const state = get();
    if (
      state.canvasConfig.backgroundColor === color &&
      !state.canvasConfig.backgroundGradient &&
      !state.canvasConfig.backgroundImageUri
    ) {
      return;
    }
    set({
      past: pushHistory(state),
      future: [],
      canvasConfig: {
        ...state.canvasConfig,
        backgroundColor: color,
        backgroundGradient: null,
        backgroundImageUri: null,
        backgroundImageOverlay: null,
      },
    });
  },

  setBackgroundGradient: (gradient) => {
    const state = get();
    set({
      past: pushHistory(state),
      future: [],
      canvasConfig: {
        ...state.canvasConfig,
        backgroundColor: gradient ? gradient.colors[0] : state.canvasConfig.backgroundColor,
        backgroundGradient: gradient,
        backgroundImageUri: null,
        backgroundImageOverlay: null,
      },
    });
  },

  setBackgroundPattern: (pattern) => {
    const state = get();
    if ((state.canvasConfig.backgroundPattern ?? 'none') === pattern) return;
    set({
      past: pushHistory(state),
      future: [],
      canvasConfig: {
        ...state.canvasConfig,
        backgroundPattern: pattern,
      },
    });
  },

  setBackgroundImage: (imageUri, overlayColor = null) => {
    const state = get();
    set({
      past: pushHistory(state),
      future: [],
      canvasConfig: {
        ...state.canvasConfig,
        backgroundImageUri: imageUri,
        backgroundImageOverlay: overlayColor,
        backgroundGradient: imageUri ? null : state.canvasConfig.backgroundGradient,
      },
    });
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;
    const previous = state.past[state.past.length - 1];
    const nextPast = state.past.slice(0, state.past.length - 1);
    const currentSnapshot = cloneSnapshot(state);

    set({
      layers: previous.layers,
      canvasConfig: previous.canvasConfig,
      selectedLayerId: previous.selectedLayerId,
      past: nextPast,
      future: [currentSnapshot, ...state.future].slice(0, MAX_HISTORY),
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const next = state.future[0];
    const nextFuture = state.future.slice(1);
    const currentSnapshot = cloneSnapshot(state);

    set({
      layers: next.layers,
      canvasConfig: next.canvasConfig,
      selectedLayerId: next.selectedLayerId,
      past: [...state.past, currentSnapshot].slice(-MAX_HISTORY),
      future: nextFuture,
    });
  },
}));
