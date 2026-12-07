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
  | 'Nunito'
  | 'System'
  | 'Serif'
  | 'Monospace'
  | 'Condensed'
  | 'Rounded'
  | 'Display'
  | 'Script'
  | 'Editorial'
  | 'Geometric'
  | 'Slab';

export type TextAlignOption = 'left' | 'center' | 'right';

export type ShapeType =
  | 'rectangle'
  | 'roundedRect'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'pill'
  | 'diamond'
  | 'hexagon'
  | 'pentagon'
  | 'octagon'
  | 'heart'
  | 'arrowRight'
  | 'speechBubble'
  | 'arch'
  | 'ring';

export type StickerId =
  | 'badge-new-post'
  | 'badge-link-bio'
  | 'badge-save-this'
  | 'badge-swipe-up'
  | 'badge-out-now'
  | 'badge-limited'
  | 'badge-tap-here'
  | 'badge-qa'
  | 'badge-featured'
  | 'badge-bts'
  | 'badge-promo'
  | 'badge-collab'
  | 'icon-sparkle'
  | 'icon-heart'
  | 'icon-verified'
  | 'icon-pin'
  | 'icon-arrow'
  | 'icon-starburst'
  | 'icon-fire'
  | 'icon-crown'
  | 'icon-camera'
  | 'icon-lightning'
  | 'icon-sun'
  | 'icon-moon'
  | 'icon-award'
  | 'icon-music'
  | 'icon-bookmark'
  | 'icon-chat'
  | 'icon-globe';

export type StickerVariant = 'filled' | 'outline' | 'soft';

export type ImageFrameShape =
  | 'none'
  | 'rounded'
  | 'circle'
  | 'pill'
  | 'arch'
  | 'diamond'
  | 'hexagon'
  | 'star';

export type LayerAlignAction =
  | 'left'
  | 'centerH'
  | 'right'
  | 'top'
  | 'centerV'
  | 'bottom'
  | 'centerBoth';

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
  frameShape?: ImageFrameShape;
  borderColor?: string;
  borderWidth?: number;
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
  underline?: boolean;
  uppercase?: boolean;
  letterSpacing?: number;
  textShadow?: boolean;
  backgroundHighlight?: string | null;
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  shapeType: ShapeType;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  cornerRadius: number;
}

export interface StickerLayer extends BaseLayer {
  type: 'sticker';
  stickerId: StickerId;
  label: string;
  color: string;
  variant: StickerVariant;
}

export type Layer = ImageLayer | TextLayer | ShapeLayer | StickerLayer;

export type BackgroundPattern = 'none' | 'dots' | 'grid' | 'stripes' | 'rings';

export interface BackgroundGradient {
  id: string;
  label: string;
  colors: [string, string];
  direction: 'vertical' | 'diagonal';
  glowColor?: string;
}

export interface CreativeBackdropPreset {
  id: string;
  label: string;
  imageUrl: string;
  overlayColor?: string;
}

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string;
  backgroundGradient?: BackgroundGradient | null;
  backgroundPattern?: BackgroundPattern;
  backgroundImageUri?: string | null;
  backgroundImageOverlay?: string | null;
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

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

export type TemplateLayer = DistributiveOmit<Layer, 'id'>;

export interface InstagramTemplate {
  id: string;
  title: string;
  category: 'Post' | 'Story' | 'Carousel';
  aspectLabel: string;
  canvasConfig: CanvasConfig;
  layers: TemplateLayer[];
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
