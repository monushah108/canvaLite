export type FilterPreset =
  | 'original'
  | 'vivid'
  | 'mono'
  | 'warm'
  | 'cool'
  | 'fade';

export interface ImageAdjustments {
  /** Range: -1 to 1 (default 0) */
  brightness: number;
  /** Range: 0.5 to 2.0 (default 1) */
  contrast: number;
  /** Range: 0 to 2.0 (default 1) */
  saturation: number;
  /** Range: 0 to 20 (default 0) */
  blur: number;
}

export type FontFamilyOption =
  | 'System'
  | 'Serif'
  | 'Monospace'
  | 'Condensed';

export type TextAlignOption = 'left' | 'center' | 'right';

export type ShapeType =
  | 'rectangle'
  | 'roundedRect'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'pill';

export interface BaseLayer {
  id: string;
  name: string;
  /** Center X in canvas pixel coordinates */
  x: number;
  /** Center Y in canvas pixel coordinates */
  y: number;
  /** Base unscaled width in canvas pixel coordinates */
  width: number;
  /** Base unscaled height in canvas pixel coordinates */
  height: number;
  /** Uniform scale multiplier */
  scale: number;
  /** Rotation in radians */
  rotation: number;
  /** Opacity from 0 to 1 */
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  uri: string;
  naturalWidth: number;
  naturalHeight: number;
  filter: FilterPreset;
  adjustments: ImageAdjustments;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: FontFamilyOption;
  color: string;
  textAlign: TextAlignOption;
  bold: boolean;
  italic: boolean;
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  shapeType: ShapeType;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  cornerRadius: number;
}

export type Layer = ImageLayer | TextLayer | ShapeLayer;

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string;
}

export interface HistorySnapshot {
  layers: Layer[];
  canvasConfig: CanvasConfig;
  selectedLayerId: string | null;
}

export interface CanvasState {
  draftId: string | null;
  draftTitle: string;
  layers: Layer[];
  selectedLayerId: string | null;
  canvasConfig: CanvasConfig;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
}

export interface CanvasPreset {
  id: string;
  label: string;
  subtitle: string;
  width: number;
  height: number;
  aspectRatioLabel: string;
}

export interface DraftSummary {
  id: string;
  title: string;
  width: number;
  height: number;
  backgroundColor: string;
  layerCount: number;
  thumbnailUri: string | null;
  updatedAt: number;
}

export interface DraftDocument {
  id: string;
  title: string;
  canvasConfig: CanvasConfig;
  layers: Layer[];
  thumbnailUri: string | null;
  updatedAt: number;
}

export type ExportFormat = 'png' | 'jpg';
export type ExportMultiplier = 1 | 2;
