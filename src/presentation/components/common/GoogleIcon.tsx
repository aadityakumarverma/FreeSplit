import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { GoogleSvgIcon } from '../../../assets/icons';

interface GoogleIconProps {
  size?: number;
  style?: ViewStyle;
}

export const GoogleIcon: React.FC<GoogleIconProps> = ({
  size = 20,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <GoogleSvgIcon size={size} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
