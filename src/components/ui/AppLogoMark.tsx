import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface AppLogoMarkProps {
  size?: 'lg' | 'sm';
}

export const AppLogoMark: React.FC<AppLogoMarkProps> = ({ size = 'lg' }) => {
  if (size === 'sm') {
    return (
      <View style={styles.smWrap}>
        <LinearGradient
          colors={['#F59E0B', '#EC4899', '#6366F1']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.smStem}
        />
        <LinearGradient
          colors={['#EC4899', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.smBowl}
        />
      </View>
    );
  }

  return (
    <View style={styles.lgWrap}>
      <View style={styles.lgStem} />
      <LinearGradient
        colors={['#FFFFFF', 'rgba(255, 255, 255, 0.55)']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.lgBowl}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  lgWrap: {
    width: 62,
    height: 70,
    position: 'relative',
  },
  lgStem: {
    position: 'absolute',
    left: 6,
    top: 4,
    width: 24,
    height: 62,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  lgBowl: {
    position: 'absolute',
    left: 20,
    top: 4,
    width: 36,
    height: 40,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderTopLeftRadius: 6,
  },
  smWrap: {
    width: 26,
    height: 28,
    position: 'relative',
  },
  smStem: {
    position: 'absolute',
    left: 2,
    top: 2,
    width: 10,
    height: 24,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 2,
  },
  smBowl: {
    position: 'absolute',
    left: 8,
    top: 2,
    width: 15,
    height: 16,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 3,
    opacity: 0.9,
  },
});
