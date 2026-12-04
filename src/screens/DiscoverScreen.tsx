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
  TOON_PROMO_IMAGE,
  type ContentTypeItem,
  type GamingFeedItem,
  type PopularCategoryItem,
} from '@/constants/discoverData';
import type { FilterPreset } from '@/types/canvas';

type BottomNavTab = 'home' | 'explore' | 'challenges' | 'profile';

export interface DiscoverScreenProps {
  onOpenPaywall: () => void;
  onOpenStudio: () => void;
  onImportPhoto: () => void;
  onCreateBlankCanvas: (width: number, height: number, title: string) => void;
  onOpenSampleEdit: (imageUrl: string, title: string, filter: FilterPreset) => void;
  onOpenStickersFlow: () => void;
}

function getContentTypeIcon(
  id: ContentTypeItem['id']
): keyof typeof Ionicons.glyphMap {
  if (id === 'stickers') return 'happy-outline';
  if (id === 'images') return 'images-outline';
  if (id === 'templates') return 'grid-outline';
  return 'repeat-outline';
}

function getBrandIcon(
  brand: PopularCategoryItem['brand']
): keyof typeof Ionicons.glyphMap {
  if (brand === 'facebook') return 'logo-facebook';
  if (brand === 'youtube') return 'logo-youtube';
  return 'logo-instagram';
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  onOpenPaywall,
  onOpenStudio,
  onImportPhoto,
  onCreateBlankCanvas,
  onOpenSampleEdit,
  onOpenStickersFlow,
}) => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BottomNavTab>('explore');
  const [createMenuVisible, setCreateMenuVisible] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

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
        'Weekly Challenges',
        'Join the "Toon Portrait" & "Minimal IG Post" creative challenges in Canvas Studio.'
      );
    } else if (tab === 'profile') {
      onOpenStudio();
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onOpenPaywall}
          style={styles.headerLeft}
          hitSlop={8}
          accessibilityLabel="Open Pro subscription"
        >
          <AppLogoMark size="sm" />
        </Pressable>

        <Text style={styles.headerTitle}>Discover</Text>

        <Pressable
          onPress={onOpenStudio}
          style={styles.headerRight}
          hitSlop={8}
          accessibilityLabel="Open drafts and templates studio"
        >
          <Feather name="layers" size={18} color="#111827" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Feather name="search" size={18} color="#6B7280" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search"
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

        {/* Featured Promo Banner */}
        <Pressable
          onPress={() =>
            onOpenSampleEdit(TOON_PROMO_IMAGE, 'Toon Style Transfer', 'vivid')
          }
          style={styles.promoWrap}
        >
          <LinearGradient
            colors={['#7C3AED', '#EC4899']}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.85 }}
            style={styles.promoCard}
          >
            <View style={styles.promoLeft}>
              <Text style={styles.promoTitle}>Create yourself{'\n'}into Toon</Text>
              <Text style={styles.promoSub}>
                Copy any look with AI{'\n'}Style Transfer
              </Text>
              <Pressable
                onPress={() =>
                  onOpenSampleEdit(TOON_PROMO_IMAGE, 'Toon Style Transfer', 'vivid')
                }
                style={styles.promoCta}
              >
                <Text style={styles.promoCtaText}>Explore Now</Text>
              </Pressable>
            </View>

            <View style={styles.promoGraphic}>
              <Image
                source={{ uri: TOON_PROMO_IMAGE }}
                style={styles.promoImage}
                resizeMode="cover"
              />
              {/* Stylized pop-art / split graphic overlay on left half */}
              <LinearGradient
                colors={['rgba(236, 72, 153, 0.35)', 'rgba(250, 204, 21, 0.28)']}
                style={styles.promoSplitTint}
              />
              <View style={styles.promoSplitLine} />
            </View>
          </LinearGradient>
        </Pressable>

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
              color={activeTab === 'explore' ? '#EC4899' : '#9CA3AF'}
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
                onCreateBlankCanvas(1080, 1080, 'Blank Canvas');
              }}
              style={styles.sheetOption}
            >
              <View style={styles.sheetIconBox}>
                <Feather name="plus-square" size={18} color="#111827" />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Blank Canvas (1:1)</Text>
                <Text style={styles.sheetOptionSub}>
                  Start fresh with stickers, text, and shapes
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
                <Text style={styles.sheetOptionTitle}>Templates & Drafts</Text>
                <Text style={styles.sheetOptionSub}>
                  Browse Instagram presets and recent projects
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
  headerLeft: {
    width: 36,
    height: 36,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.2,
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
    marginHorizontal: 18,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  filterBtn: {
    paddingLeft: 4,
  },
  promoWrap: {
    marginHorizontal: 18,
    marginTop: 16,
  },
  promoCard: {
    borderRadius: 16,
    height: 152,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  promoLeft: {
    flex: 1.15,
    paddingLeft: 18,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  promoTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 23,
    letterSpacing: -0.3,
  },
  promoSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.86)',
    lineHeight: 15,
  },
  promoCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  promoCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  promoGraphic: {
    flex: 0.95,
    position: 'relative',
    backgroundColor: '#F3F4F6',
  },
  promoImage: {
    width: '100%',
    height: '100%',
  },
  promoSplitTint: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '50%',
  },
  promoSplitLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1.5,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  contentTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  contentTypeItem: {
    alignItems: 'center',
    width: 72,
  },
  contentTypeCircle: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  contentTypeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  sectionBlock: {
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  sectionTitleLarge: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },
  horizontalList: {
    paddingHorizontal: 18,
    gap: 12,
  },
  categoryCard: {
    alignItems: 'center',
  },
  categoryTile: {
    width: 106,
    height: 106,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  gamingCard: {
    width: 156,
    height: 112,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    position: 'relative',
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
