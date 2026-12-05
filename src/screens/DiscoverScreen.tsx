import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogoMark } from '@/components/ui/AppLogoMark';
import {
  CONTENT_TYPES,
  GAMING_CONTENT_ITEMS,
  POPULAR_CATEGORIES,
  type ContentTypeItem,
  type GamingFeedItem,
  type PopularCategoryItem,
} from '@/constants/discoverData';
import {
  BACKGROUND_GRADIENTS,
  CREATIVE_BACKDROPS,
  FONT_OPTIONS,
  resolveFontFamilies,
  SHAPE_OPTIONS,
  STICKER_CATALOG,
  type ShapeOptionItem,
  type StickerCatalogItem,
} from '@/constants/theme';
import type {
  BackgroundGradient,
  CreativeBackdropPreset,
  FilterPreset,
  FontFamilyOption,
} from '@/types/canvas';

type BottomNavTab = 'home' | 'explore' | 'challenges' | 'profile';

export interface DiscoverScreenProps {
  onOpenStudio: () => void;
  onImportPhoto: () => void;
  onCreateBlankCanvas: (width: number, height: number, title: string) => void;
  onOpenSampleEdit: (imageUrl: string, title: string, filter: FilterPreset) => void;
  onOpenStickersFlow: () => void;
  onSelectGradientBackground: (gradient: BackgroundGradient) => void;
  onSelectBackdropBackground: (backdrop: CreativeBackdropPreset) => void;
  onSelectShapeElement: (item: ShapeOptionItem) => void;
  onSelectCatalogSticker: (item: StickerCatalogItem) => void;
  onSelectFontPreset: (fontFamily: FontFamilyOption, label: string) => void;
}

function getContentTypeIcon(
  id: ContentTypeItem['id']
): keyof typeof Ionicons.glyphMap {
  if (id === 'elements') return 'shapes-outline';
  if (id === 'fonts') return 'text-outline';
  if (id === 'images') return 'images-outline';
  return 'sparkles-outline';
}

function getBrandIcon(
  brand: PopularCategoryItem['brand']
): keyof typeof Ionicons.glyphMap {
  if (brand === 'facebook') return 'logo-facebook';
  if (brand === 'youtube') return 'logo-youtube';
  return 'logo-instagram';
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  onOpenStudio,
  onImportPhoto,
  onCreateBlankCanvas,
  onOpenSampleEdit,
  onOpenStickersFlow,
  onSelectGradientBackground,
  onSelectBackdropBackground,
  onSelectShapeElement,
  onSelectCatalogSticker,
  onSelectFontPreset,
}) => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BottomNavTab>('explore');
  const [createMenuVisible, setCreateMenuVisible] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredShapes = normalizedQuery
    ? SHAPE_OPTIONS.filter((s) => s.label.toLowerCase().includes(normalizedQuery))
    : SHAPE_OPTIONS;

  const filteredFonts = normalizedQuery
    ? FONT_OPTIONS.filter((f) => f.label.toLowerCase().includes(normalizedQuery))
    : FONT_OPTIONS;

  const filteredCatalogStickers = normalizedQuery
    ? STICKER_CATALOG.filter(
        (s) =>
          s.name.toLowerCase().includes(normalizedQuery) ||
          s.label.toLowerCase().includes(normalizedQuery)
      )
    : STICKER_CATALOG;

  const filteredGradients = normalizedQuery
    ? BACKGROUND_GRADIENTS.filter((g) => g.label.toLowerCase().includes(normalizedQuery))
    : BACKGROUND_GRADIENTS;

  const filteredBackdrops = normalizedQuery
    ? CREATIVE_BACKDROPS.filter((b) => b.label.toLowerCase().includes(normalizedQuery))
    : CREATIVE_BACKDROPS;

  const filteredCategories = normalizedQuery
    ? POPULAR_CATEGORIES.filter((cat) =>
        cat.title.toLowerCase().includes(normalizedQuery)
      )
    : POPULAR_CATEGORIES;

  const filteredGaming = normalizedQuery
    ? GAMING_CONTENT_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.subtitle.toLowerCase().includes(normalizedQuery)
      )
    : GAMING_CONTENT_ITEMS;

  const handleContentTypePress = (item: ContentTypeItem) => {
    if (item.id === 'images') {
      onImportPhoto();
      return;
    }
    if (item.id === 'stickers') {
      onOpenStickersFlow();
      return;
    }
    if (item.id === 'fonts') {
      onSelectFontPreset('Editorial', 'Typography');
      return;
    }
    onOpenStudio();
  };

  const handleCategoryPress = (category: PopularCategoryItem) => {
    onCreateBlankCanvas(category.width, category.height, `${category.title} Post`);
  };

  const handleGamingPress = (item: GamingFeedItem) => {
    onOpenSampleEdit(item.imageUrl, item.title, item.filter);
  };

  const handleNavPress = (tab: BottomNavTab) => {
    setActiveTab(tab);
    if (tab === 'home') {
      onOpenStudio();
    } else if (tab === 'challenges') {
      Alert.alert(
        'Creative Prompts',
        'Try combining Aura Backgrounds with Graphic Elements and Editorial Fonts in CanvaLite.'
      );
    } else if (tab === 'profile') {
      onOpenStudio();
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Top Header with SVG CanvaLite Icon & Logo */}
      <View style={styles.header}>
        <Pressable
          onPress={onOpenStudio}
          style={styles.headerLogoPress}
          hitSlop={8}
          accessibilityLabel="CanvaLite workspace"
        >
          <AppLogoMark size="sm" showWordmark />
        </Pressable>

        <View style={styles.headerRightRow}>
          <Text style={styles.headerDiscoverBadge}>Discover</Text>
          <Pressable
            onPress={onOpenStudio}
            style={styles.headerRight}
            hitSlop={8}
            accessibilityLabel="Open drafts and elements studio"
          >
            <Feather name="layers" size={18} color="#111827" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 104 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Feather name="search" size={18} color="#6B7280" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search elements, fonts, backdrops..."
            placeholderTextColor="#6B7280"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Feather name="x-circle" size={16} color="#9CA3AF" />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => setCreateMenuVisible(true)}
            style={styles.filterBtn}
            hitSlop={8}
          >
            <Feather name="sliders" size={17} color="#111827" />
          </Pressable>
        </View>

        {/* Content Type Row */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Content Type</Text>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text style={styles.viewAllText}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.contentTypeRow}>
          {CONTENT_TYPES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleContentTypePress(item)}
              style={styles.contentTypeItem}
            >
              <View
                style={[
                  styles.contentTypeCircle,
                  {
                    backgroundColor: item.tintBg,
                    borderColor: item.borderColor,
                  },
                ]}
              >
                <Ionicons
                  name={getContentTypeIcon(item.id)}
                  size={24}
                  color={item.iconColor}
                />
              </View>
              <Text style={styles.contentTypeLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Graphic Elements Showcase */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <View>
            <Text style={styles.sectionTitleLarge}>Design Elements</Text>
            <Text style={styles.sectionSubInline}>
              Shapes, frames, arches, callouts & graphic symbols
            </Text>
          </View>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text style={styles.viewAllText}>Open Studio</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredShapes.map((shape) => (
            <Pressable
              key={shape.id}
              onPress={() => onSelectShapeElement(shape)}
              style={styles.elementCard}
            >
              <View style={styles.elementIconStage}>
                <Ionicons name={shape.icon} size={30} color={shape.defaultColor} />
              </View>
              <Text style={styles.elementCardLabel} numberOfLines={1}>
                {shape.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Badges & Graphic Accents */}
        <View style={[styles.sectionHeader, { marginTop: 22 }]}>
          <View>
            <Text style={styles.sectionTitleLarge}>Badges & Accents</Text>
            <Text style={styles.sectionSubInline}>
              Tap any badge or vector accent to place on canvas
            </Text>
          </View>
          <Pressable onPress={onOpenStickersFlow} hitSlop={8}>
            <Text style={styles.viewAllText}>Browse More</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredCatalogStickers.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => onSelectCatalogSticker(item)}
              style={styles.badgeCard}
            >
              <View style={styles.badgeThumbBox}>
                {item.kind === 'badge' ? (
                  <View
                    style={[
                      styles.miniBadgePill,
                      { backgroundColor: item.defaultColor },
                    ]}
                  >
                    <Text style={styles.miniBadgeText} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </View>
                ) : (
                  <Ionicons
                    name={item.previewIcon ?? 'sparkles'}
                    size={30}
                    color={item.defaultColor}
                  />
                )}
              </View>
              <Text style={styles.badgeName} numberOfLines={1}>
                {item.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Font Families Showcase */}
        <View style={[styles.sectionHeader, { marginTop: 22 }]}>
          <View>
            <Text style={styles.sectionTitleLarge}>Font Families</Text>
            <Text style={styles.sectionSubInline}>
              Start typing with curated typography styles
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredFonts.map((font) => {
            const familyName = resolveFontFamilies(font.id)[0];
            return (
              <Pressable
                key={font.id}
                onPress={() => onSelectFontPreset(font.id, font.label)}
                style={styles.fontCard}
              >
                <Text
                  style={[styles.fontSampleGlyph, { fontFamily: familyName }]}
                  numberOfLines={1}
                >
                  Aa
                </Text>
                <Text style={styles.fontCardLabel} numberOfLines={1}>
                  {font.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Creative Backgrounds Showcase */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <View>
            <Text style={styles.sectionTitleLarge}>Creative Backgrounds</Text>
            <Text style={styles.sectionSubInline}>
              Aura gradients and editorial textures for your canvas
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredBackdrops.map((backdrop) => (
            <Pressable
              key={backdrop.id}
              onPress={() => onSelectBackdropBackground(backdrop)}
              style={styles.backdropCard}
            >
              <View style={styles.backdropImageWrap}>
                <Image
                  source={{ uri: backdrop.imageUrl }}
                  style={styles.backdropImage}
                  resizeMode="cover"
                />
                {backdrop.overlayColor ? (
                  <View
                    style={[
                      StyleSheet.absoluteFill,
                      { backgroundColor: backdrop.overlayColor },
                    ]}
                  />
                ) : null}
                <View style={styles.backdropTag}>
                  <Text style={styles.backdropTagText}>Backdrop</Text>
                </View>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {backdrop.label}
              </Text>
            </Pressable>
          ))}

          {filteredGradients.map((grad) => (
            <Pressable
              key={grad.id}
              onPress={() => onSelectGradientBackground(grad)}
              style={styles.backdropCard}
            >
              <LinearGradient
                colors={grad.colors}
                start={{ x: 0, y: 0 }}
                end={grad.direction === 'diagonal' ? { x: 1, y: 1 } : { x: 0, y: 1 }}
                style={styles.backdropImageWrap}
              >
                {grad.glowColor ? (
                  <View
                    style={[
                      styles.auraGlowBlob,
                      { backgroundColor: grad.glowColor },
                    ]}
                  />
                ) : null}
                <View style={styles.backdropTag}>
                  <Text style={styles.backdropTagText}>Aura</Text>
                </View>
              </LinearGradient>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {grad.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Top Popular Categories */}
        <View style={[styles.sectionBlock, { marginTop: 24 }]}>
          <Text style={styles.sectionTitleLarge}>Top Popular Categories</Text>
          <Text style={styles.sectionSub}>
            Browse and collect assets to use in your next edit
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredCategories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => handleCategoryPress(cat)}
              style={styles.categoryCard}
            >
              <LinearGradient
                colors={cat.gradientColors}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.categoryTile}
              >
                <Ionicons
                  name={getBrandIcon(cat.brand)}
                  size={44}
                  color="#FFFFFF"
                />
              </LinearGradient>
              <Text style={styles.categoryLabel}>{cat.title}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Secondary Feed: Gaming Content */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <Text style={styles.sectionTitle}>Gaming Content</Text>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text style={styles.viewAllText}>See More</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {filteredGaming.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleGamingPress(item)}
              style={styles.gamingCard}
            >
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.gamingImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(17, 24, 39, 0.78)']}
                style={styles.gamingOverlay}
              >
                <Text style={styles.gamingTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.gamingSub} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </LinearGradient>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>

      {/* Floating 5-Item Bottom Navigation Bar */}
      <View
        style={[
          styles.bottomBarWrap,
          { paddingBottom: Math.max(10, insets.bottom) },
        ]}
      >
        <View style={styles.bottomBar}>
          <Pressable
            onPress={() => handleNavPress('home')}
            style={styles.navItem}
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'home' ? 'home' : 'home-outline'}
              size={22}
              color={activeTab === 'home' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('explore')}
            style={styles.navItem}
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'explore' ? 'compass' : 'compass-outline'}
              size={24}
              color={activeTab === 'explore' ? '#4F46E5' : '#9CA3AF'}
            />
          </Pressable>

          {/* Elevated Center "+" Button */}
          <Pressable
            onPress={() => setCreateMenuVisible(true)}
            style={styles.plusBtnOuter}
            accessibilityRole="button"
            accessibilityLabel="Create or pick photo"
          >
            <View style={styles.plusBtn}>
              <Feather name="plus" size={24} color="#111827" />
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('challenges')}
            style={styles.navItem}
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'challenges' ? 'trophy' : 'trophy-outline'}
              size={22}
              color={activeTab === 'challenges' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('profile')}
            style={styles.navItem}
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'profile' ? 'person' : 'person-outline'}
              size={22}
              color={activeTab === 'profile' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>
        </View>
      </View>

      {/* Create Action Sheet Modal */}
      <Modal
        visible={createMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateMenuVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalDismiss}
            onPress={() => setCreateMenuVisible(false)}
          />
          <View
            style={[
              styles.createSheet,
              { paddingBottom: Math.max(20, insets.bottom + 10) },
            ]}
          >
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Start Creating</Text>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onImportPhoto();
              }}
              style={styles.sheetOption}
            >
              <View style={styles.sheetIconBox}>
                <Feather name="image" size={18} color="#111827" />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Edit a Photo</Text>
                <Text style={styles.sheetOptionSub}>
                  Pick from your gallery and auto-size canvas
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onCreateBlankCanvas(1080, 1080, 'Creative Canvas');
              }}
              style={styles.sheetOption}
            >
              <View style={styles.sheetIconBox}>
                <Feather name="plus-square" size={18} color="#111827" />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Creative Aura Canvas (1:1)</Text>
                <Text style={styles.sheetOptionSub}>
                  Start with aura backdrop, elements, fonts, and stickers
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStickersFlow();
              }}
              style={styles.sheetOption}
            >
              <View style={styles.sheetIconBox}>
                <Ionicons name="sparkles-outline" size={18} color="#111827" />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Browse Elements & Stickers</Text>
                <Text style={styles.sheetOptionSub}>
                  Badges, vector shapes, icons, and sticker search
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStudio();
              }}
              style={styles.sheetOption}
            >
              <View style={styles.sheetIconBox}>
                <Feather name="grid" size={18} color="#111827" />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Elements & Drafts</Text>
                <Text style={styles.sheetOptionSub}>
                  Browse canvas sizes, elements, and recent projects
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  headerLogoPress: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerDiscoverBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  headerRight: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginHorizontal: 18,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  filterBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionBlock: {
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  sectionTitleLarge: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  sectionSubInline: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4F46E5',
  },
  contentTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  contentTypeItem: {
    alignItems: 'center',
    width: '23%',
  },
  contentTypeCircle: {
    width: 58,
    height: 58,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  contentTypeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  horizontalList: {
    paddingHorizontal: 18,
    gap: 12,
  },
  elementCard: {
    width: 92,
    alignItems: 'center',
    gap: 6,
  },
  elementIconStage: {
    width: 92,
    height: 88,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  elementCardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  badgeCard: {
    width: 96,
    alignItems: 'center',
    gap: 6,
  },
  badgeThumbBox: {
    width: 96,
    height: 86,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  miniBadgePill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: 84,
  },
  miniBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  badgeName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  fontCard: {
    width: 102,
    height: 84,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  fontSampleGlyph: {
    fontSize: 26,
    color: '#111827',
    fontWeight: '700',
  },
  fontCardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  backdropCard: {
    width: 118,
    gap: 6,
  },
  backdropImageWrap: {
    width: 118,
    height: 136,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.08)',
  },
  backdropImage: {
    width: '100%',
    height: '100%',
  },
  auraGlowBlob: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    top: -18,
    right: -18,
  },
  backdropTag: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.66)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  backdropTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  categoryCard: {
    alignItems: 'center',
    width: 106,
  },
  categoryTile: {
    width: 106,
    height: 106,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  gamingCard: {
    width: 168,
    height: 112,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#F3F4F6',
  },
  gamingImage: {
    width: '100%',
    height: '100%',
  },
  gamingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  gamingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gamingSub: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  bottomBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
  },
  navItem: {
    width: 44,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBtnOuter: {
    marginTop: -12,
  },
  plusBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.36)',
    justifyContent: 'flex-end',
  },
  modalDismiss: {
    flex: 1,
  },
  createSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  sheetIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sheetOptionText: {
    flex: 1,
  },
  sheetOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  sheetOptionSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
