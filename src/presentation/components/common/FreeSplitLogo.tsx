import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { AppLogo } from './AppLogo';

interface FreeSplitLogoProps {
  size?: number;
  showGlow?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const FreeSplitLogo: React.FC<FreeSplitLogoProps> = ({
  size = 68,
  showGlow = false,
  style,
}) => {
  return (
    <AppLogo
      size={size}
      showWordmark={false}
      showGlow={showGlow}
      elevated
      style={style}
    />
  );
};
