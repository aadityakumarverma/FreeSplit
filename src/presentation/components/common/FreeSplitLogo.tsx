import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { FreeSplitLogoSvg } from '../../../assets/icons';

interface FreeSplitLogoProps {
  size?: number;
  showGlow?: boolean;
  style?: ViewStyle;
}

export const FreeSplitLogo: React.FC<FreeSplitLogoProps> = ({
  size = 68,
  showGlow = false,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {showGlow && (
        <View
          style={[
            styles.glow,
            {
              width: size * 1.5,
              height: size * 1.5,
              borderRadius: size * 0.75,
            },
          ]}
        />
      )}
      <FreeSplitLogoSvg size={size} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    shadowColor: '#00D9FF',
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
});
