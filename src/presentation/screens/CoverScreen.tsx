import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  BackHandler,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { AppLogo } from '../components/common/AppLogo';
import { ParticleBackground } from '../components/common/ParticleBackground';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { STORAGE_KEYS } from '../../data/api/apiClient';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Cover'>;

export const CoverScreen: React.FC = () => {
  const { colors, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, displayFont),
    [colors, displayFont],
  );
  const navigation = useNavigation<NavigationProp>();

  const dot1Anim = useRef(new Animated.Value(0.3)).current;
  const dot2Anim = useRef(new Animated.Value(0.3)).current;
  const dot3Anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => true,
    );

    const createDotAnimation = (anim: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.25,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.delay(Math.max(0, 800 - delay)),
        ]),
      );
    };

    const anim1 = createDotAnimation(dot1Anim, 0);
    const anim2 = createDotAnimation(dot2Anim, 250);
    const anim3 = createDotAnimation(dot3Anim, 500);

    anim1.start();
    anim2.start();
    anim3.start();

    let cancelled = false;
    const resolveTargetRoute = async (): Promise<'Home' | 'Onboarding'> => {
      try {
        const [onboardingDone, accessToken] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE),
          AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
        ]);
        return onboardingDone === 'true' || Boolean(accessToken)
          ? 'Home'
          : 'Onboarding';
      } catch {
        return 'Onboarding';
      }
    };

    const timer = setTimeout(() => {
      resolveTargetRoute().then((route) => {
        if (!cancelled) {
          navigation.replace(route);
        }
      });
    }, 2500);

    return () => {
      cancelled = true;
      anim1.stop();
      anim2.stop();
      anim3.stop();
      clearTimeout(timer);
      backHandler.remove();
    };
  }, [dot1Anim, dot2Anim, dot3Anim, navigation]);

  const handlePress = async () => {
    try {
      const [onboardingDone, accessToken] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE),
        AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
      ]);
      navigation.replace(
        onboardingDone === 'true' || Boolean(accessToken)
          ? 'Home'
          : 'Onboarding',
      );
    } catch {
      navigation.replace('Onboarding');
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={handlePress}
      style={styles.container}
    >
      <ParticleBackground nodeCount={14} maxDistance={110} />

      <View style={styles.centerContent}>
        <AppLogo
          size={104}
          showWordmark={false}
          showGlow
          elevated
          style={styles.logo}
        />

        <Text style={styles.brandTitle}>
          FREE<Text style={styles.brandAccent}>SPLIT</Text>
        </Text>

        <Text style={styles.tagline}>SPLIT SMARTER. SETTLE SIMPLER.</Text>

        <View style={styles.techBox}>
          <Text style={styles.techTitle}>FINANCIAL INTELLIGENCE SYSTEM</Text>
          <Text style={styles.techVersion}>VERSION 01.0</Text>
        </View>

        <View style={styles.loaderRow}>
          <Animated.View
            style={[
              styles.loaderDot,
              styles.dotCyan,
              {
                opacity: dot1Anim,
                transform: [
                  {
                    scale: dot1Anim.interpolate({
                      inputRange: [0.25, 1],
                      outputRange: [0.8, 1.3],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.loaderDot,
              styles.dotPurple,
              {
                opacity: dot2Anim,
                transform: [
                  {
                    scale: dot2Anim.interpolate({
                      inputRange: [0.25, 1],
                      outputRange: [0.8, 1.3],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.loaderDot,
              styles.dotGreen,
              {
                opacity: dot3Anim,
                transform: [
                  {
                    scale: dot3Anim.interpolate({
                      inputRange: [0.25, 1],
                      outputRange: [0.8, 1.3],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors, displayFont: string) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    centerContent: {
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: 24,
    },
    logo: {
      marginBottom: 28,
    },
    brandTitle: {
      fontFamily: displayFont,
      fontSize: 48,
      fontWeight: '800',
      color: colors.textPrimary,
      letterSpacing: 2,
      lineHeight: 52,
      textAlign: 'center',
      marginBottom: 14,
    },
    brandAccent: {
      color: colors.cyan,
    },
    tagline: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      color: colors.textSecondary,
      letterSpacing: 3.5,
      textTransform: 'uppercase',
      textAlign: 'center',
      marginBottom: 28,
    },
    techBox: {
      borderColor: colors.borderSubtle,
      borderWidth: 1,
      borderRadius: 8,
      paddingVertical: 10,
      paddingHorizontal: 22,
      backgroundColor: colors.card,
      alignItems: 'center',
      marginBottom: 36,
    },
    techTitle: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 2,
      color: colors.cyan,
      fontWeight: '600',
    },
    techVersion: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      letterSpacing: 1.5,
      color: colors.textMuted,
      marginTop: 4,
    },
    loaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      height: 20,
    },
    loaderDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    dotCyan: {
      backgroundColor: colors.cyan,
    },
    dotPurple: {
      backgroundColor: colors.purple,
    },
    dotGreen: {
      backgroundColor: colors.green,
    },
  });
