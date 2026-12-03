import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '@/constants/theme';
import type { Layer } from '@/types/canvas';

interface LayersSheetProps {
  visible: boolean;
  layers: Layer[];
  selectedLayerId: string | null;
  onClose: () => void;
  onSelectLayer: (id: string) => void;
  onBringForward: (id: string) => void;
  onSendBackward: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

function getLayerIconName(layer: Layer): keyof typeof Feather.glyphMap {
  if (layer.type === 'image') return 'image';
  if (layer.type === 'text') return 'type';
  if (layer.type === 'sticker') return 'star';
  return 'square';
}

function getLayerSubtitle(layer: Layer): string {
  if (layer.type === 'text') {
    const trimmed = layer.text.trim();
    return trimmed.length > 0 ? trimmed : 'Empty text';
  }
  if (layer.type === 'image') {
    return `${layer.naturalWidth} × ${layer.naturalHeight}`;
  }
  if (layer.type === 'sticker') {
    return `Sticker · ${layer.label}`;
  }
  return layer.shapeType;
}

export const LayersSheet: React.FC<LayersSheetProps> = ({
  visible,
  layers,
  selectedLayerId,
  onClose,
  onSelectLayer,
  onBringForward,
  onSendBackward,
  onToggleVisibility,
  onToggleLock,
  onDeleteLayer,
}) => {
  const insets = useSafeAreaInsets();
  const topToBottom = [...layers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(16, insets.bottom + 8) }]}>
          <View style={styles.handleBar} />
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Layers</Text>
              <Text style={styles.subtitle}>
                {layers.length} {layers.length === 1 ? 'layer' : 'layers'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Feather name="x" size={18} color={THEME.textPrimary} />
            </Pressable>
          </View>

          {topToBottom.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="layers" size={28} color={THEME.textMuted} />
              <Text style={styles.emptyTitle}>No layers yet</Text>
              <Text style={styles.emptySubtitle}>
                Add photos, text, or shapes from the bottom toolbar.
              </Text>
            </View>
          ) : (
            <FlatList
              data={topToBottom}
              keyExtractor={(item) => item.id}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              renderItem={({ item, index }) => {
                const isSelected = item.id === selectedLayerId;
                const isTopMost = index === 0;
                const isBottomMost = index === topToBottom.length - 1;

                return (
                  <Pressable
                    onPress={() => {
                      if (!item.locked && item.visible) {
                        onSelectLayer(item.id);
                      }
                    }}
                    style={[
                      styles.row,
                      isSelected ? styles.rowSelected : null,
                      !item.visible ? styles.rowHidden : null,
                    ]}
                  >
                    <View style={styles.iconBox}>
                      <Feather
                        name={getLayerIconName(item)}
                        size={16}
                        color={THEME.textPrimary}
                      />
                    </View>

                    <View style={styles.meta}>
                      <Text style={styles.layerName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.layerSub} numberOfLines={1}>
                        {getLayerSubtitle(item)}
                      </Text>
                    </View>

                    <View style={styles.actions}>
                      <Pressable
                        onPress={() => onBringForward(item.id)}
                        disabled={isTopMost}
                        style={[styles.iconBtn, isTopMost ? styles.iconBtnDisabled : null]}
                        hitSlop={6}
                      >
                        <Feather name="arrow-up" size={15} color={THEME.textPrimary} />
                      </Pressable>

                      <Pressable
                        onPress={() => onSendBackward(item.id)}
                        disabled={isBottomMost}
                        style={[styles.iconBtn, isBottomMost ? styles.iconBtnDisabled : null]}
                        hitSlop={6}
                      >
                        <Feather name="arrow-down" size={15} color={THEME.textPrimary} />
                      </Pressable>

                      <Pressable
                        onPress={() => onToggleVisibility(item.id)}
                        style={styles.iconBtn}
                        hitSlop={6}
                      >
                        <Feather
                          name={item.visible ? 'eye' : 'eye-off'}
                          size={15}
                          color={item.visible ? THEME.textPrimary : THEME.textMuted}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => onToggleLock(item.id)}
                        style={styles.iconBtn}
                        hitSlop={6}
                      >
                        <Feather
                          name={item.locked ? 'lock' : 'unlock'}
                          size={15}
                          color={item.locked ? THEME.textPrimary : THEME.textMuted}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => onDeleteLayer(item.id)}
                        style={styles.iconBtn}
                        hitSlop={6}
                      >
                        <Feather name="trash-2" size={15} color={THEME.danger} />
                      </Pressable>
                    </View>
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.32)',
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: THEME.border,
    maxHeight: '70%',
    paddingTop: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.borderStrong,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    padding: 16,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  rowSelected: {
    borderColor: THEME.textPrimary,
    backgroundColor: THEME.surfaceSubtle,
  },
  rowHidden: {
    opacity: 0.55,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  meta: {
    flex: 1,
    marginRight: 8,
  },
  layerName: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  layerSub: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surfaceSubtle,
  },
  iconBtnDisabled: {
    opacity: 0.3,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    color: THEME.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
