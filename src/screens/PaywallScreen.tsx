import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PillButton } from '@/components/ui/PillButton';
import { PAYWALL_COLLAGE_COLUMNS } from '@/constants/discoverData';

export type SubscriptionPlan = 'trial' | 'yearly' | 'monthly';

export interface PaywallScreenProps {
  onSelectPlan: (plan: SubscriptionPlan) => void;
  onDismiss: () => void;
}

export const PaywallScreen: React.FC<PaywallScreenProps> = ({
  onSelectPlan,
  onDismiss,
}) => {
  const insets = useSafeAreaInsets();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('yearly');

  const handlePlanPress = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    onSelectPlan(plan);
  };

  const handleFooterAction = (label: string) => {
    if (label === 'Restore') {
      Alert.alert('Restore Purchases', 'No previous subscription found on this account.');
      return;
    }
    Alert.alert(label, `Opening ${label} details.`);
  };

  return (
    <View style={styles.root}>
      {/* Upper 55% Angled Collage Grid */}
      <View style={styles.collageContainer}>
        <View style={styles.tiltedGrid}>
          {PAYWALL_COLLAGE_COLUMNS.map((column, colIdx) => (
            <View
              key={`col-${colIdx}`}
              style={[
                styles.collageCol,
                colIdx === 1 ? styles.collageColOffset : null,
              ]}
            >
              {column.map((tile) => (
                <View key={tile.id} style={styles.tileCard}>
                  <Image
                    source={{ uri: tile.imageUrl }}
                    style={styles.tileImage}
                    resizeMode="cover"
                  />
                  {tile.overlayTint ? (
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: tile.overlayTint },
                      ]}
                    />
                  ) : null}
                  {tile.splitHalf ? (
                    <View style={styles.splitHalfOverlay}>
                      <View style={styles.splitDivider} />
                    </View>
                  ) : null}
                  {tile.badgeText ? (
                    <View style={styles.tileBadge}>
                      <Text style={styles.tileBadgeText}>{tile.badgeText}</Text>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Smooth Linear Gradient Fade into White */}
        <LinearGradient
          colors={['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.78)', '#FFFFFF']}
          locations={[0, 0.62, 1]}
          style={styles.fadeMask}
          pointerEvents="none"
        />

        {/* Top Dismiss Button */}
        <Pressable
          onPress={onDismiss}
          style={[styles.closeBtn, { top: Math.max(14, insets.top + 8) }]}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close subscription screen"
        >
          <Feather name="x" size={18} color="#111827" />
        </Pressable>
      </View>

      {/* Bottom Pricing Stack */}
      <View
        style={[
          styles.pricingContainer,
          { paddingBottom: Math.max(20, insets.bottom + 10) },
        ]}
      >
        <View style={styles.headlineWrap}>
          <Text style={styles.headline}>Unlock Pro Studio Tools</Text>
          <Text style={styles.subheadline}>
            Unlimited AI styles, HD exports, and premium templates
          </Text>
        </View>

        <View style={styles.planStack}>
          <PillButton
            label="Use Free Trial"
            variant={selectedPlan === 'trial' ? 'solidDark' : 'outline'}
            onPress={() => handlePlanPress('trial')}
          />

          <PillButton
            label="Yearly $55.99 ($4.66/Mon)"
            variant={selectedPlan === 'yearly' ? 'solidDark' : 'outline'}
            onPress={() => handlePlanPress('yearly')}
          />

          <PillButton
            label="Monthly $11.99"
            variant={selectedPlan === 'monthly' ? 'solidDark' : 'outline'}
            onPress={() => handlePlanPress('monthly')}
          />
        </View>

        <Text style={styles.renewalNote}>
          Renews automatically. Cancel at least 24 hours{'\n'}prior to your renewal date.
        </Text>

        <View style={styles.footerLinks}>
          <Pressable onPress={() => handleFooterAction('Terms of Use')} hitSlop={6}>
            <Text style={styles.footerLinkText}>Terms of Use</Text>
          </Pressable>
          <Text style={styles.footerSep}>|</Text>
          <Pressable onPress={() => handleFooterAction('Privacy Policy')} hitSlop={6}>
            <Text style={styles.footerLinkText}>Privacy Policy</Text>
          </Pressable>
          <Text style={styles.footerSep}>|</Text>
          <Pressable onPress={() => handleFooterAction('Restore')} hitSlop={6}>
            <Text style={styles.footerLinkText}>Restore</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  collageContainer: {
    flex: 1.18,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    position: 'relative',
  },
  tiltedGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: -46,
    transform: [{ rotate: '-16deg' }, { scale: 1.18 }],
  },
  collageCol: {
    gap: 10,
    width: 122,
  },
  collageColOffset: {
    marginTop: 28,
  },
  tileCard: {
    width: 122,
    height: 122,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    position: 'relative',
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  splitHalfOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  splitDivider: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: '#FFFFFF',
  },
  tileBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: '#FACC15',
  },
  tileBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.4,
  },
  fadeMask: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '46%',
  },
  closeBtn: {
    position: 'absolute',
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pricingContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 4,
  },
  headlineWrap: {
    alignItems: 'center',
    marginBottom: 14,
  },
  headline: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.3,
  },
  subheadline: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
    textAlign: 'center',
  },
  planStack: {
    gap: 11,
  },
  renewalNote: {
    marginTop: 14,
    fontSize: 11,
    lineHeight: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  footerLinkText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  footerSep: {
    fontSize: 11,
    color: '#D1D5DB',
  },
});
