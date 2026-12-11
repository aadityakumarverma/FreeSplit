import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../../theme/Colors';
import { Typography } from '../../../theme/Typography';

interface UserAvatarProps {
  avatar?: string;
  name?: string;
  size?: number;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}

export const isAvatarUrl = (val?: string): boolean =>
  Boolean(val && /^https?:\/\//i.test(val.trim()));

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatar,
  name,
  size = 34,
  color = Colors.cyan,
  backgroundColor = 'rgba(0, 217, 255, 0.12)',
  borderColor = 'rgba(0, 217, 255, 0.4)',
  borderWidth = 1.2,
  fontSize,
  style,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [avatar]);

  const showImage = isAvatarUrl(avatar) && !imageFailed;
  const fallbackInitial =
    avatar && !isAvatarUrl(avatar)
      ? avatar.trim().slice(0, 2).toUpperCase()
      : name?.trim().charAt(0).toUpperCase() || 'U';

  const resolvedFontSize = fontSize ?? Math.max(10, Math.round(size * 0.38));

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderColor,
          borderWidth,
        },
        style,
      ]}
    >
      {showImage ? (
        <Image
          source={{ uri: avatar!.trim() }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Text
          style={[
            styles.initial,
            { color, fontSize: resolvedFontSize },
          ]}
          numberOfLines={1}
        >
          {fallbackInitial}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initial: {
    fontFamily: Typography.family.mono,
    fontWeight: '700',
  },
});
