import React, { useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { OrbitalNetworkSvg } from '../../assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemeColors } from '../../theme/Colors';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/Typography';
import { AppLogo } from '../components/common/AppLogo';
import { Button } from '../components/common/Button';
import { ParticleBackground } from '../components/common/ParticleBackground';
import { RootStackParamList } from '../../navigation/AppNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../data/api/apiClient';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Onboarding'
>;

export const OnboardingScreen: React.FC = () => {
  const { colors, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, displayFont),
    [colors, displayFont],
  );
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [currentStep, setCurrentStep] = useState(0);

  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<any>(null);

  const slides = useMemo(
    () => [
      {
        id: 0,
        visual: <ScreenOneVisual colors={colors} styles={styles} />,
        techLabel: 'FINANCIAL NETWORK INITIALIZING...',
        heading: 'Split smarter.',
        subheading: 'One command center for every shared expense.',
      },
      {
        id: 1,
        visual: <ScreenTwoVisual colors={colors} styles={styles} />,
        techLabel: 'TRANSPARENT BALANCE FLOWS',
        heading: 'Know who owes whom.',
        subheading:
          'FreeSplit keeps every shared payment clear, transparent and easy to understand.',
      },
      {
        id: 2,
        visual: <ScreenThreeVisual styles={styles} />,
        techLabel: 'DEBT MINIMIZATION ENGINE',
        heading: 'Settle with less effort.',
        subheading:
          'FreeSplit optimizes group balances so fewer payments are needed.',
      },
    ],
    [colors, styles],
  );

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offset = event.nativeEvent.contentOffset.x;
        const page = Math.round(offset / width);
        if (page !== currentStep && page >= 0 && page <= 2) {
          setCurrentStep(page);
        }
      },
    },
  );

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offset = event.nativeEvent.contentOffset.x;
    const page = Math.round(offset / width);
    if (page >= 0 && page <= 2) {
      setCurrentStep(page);
    }
  };

  const handleNext = () => {
    if (currentStep < 2) {
      const nextStep = currentStep + 1;
      scrollViewRef.current?.scrollTo({
        x: nextStep * width,
        animated: true,
      });
      setCurrentStep(nextStep);
    }
  };

  const handleSkip = () => {
    scrollViewRef.current?.scrollTo({
      x: 2 * width,
      animated: true,
    });
    setCurrentStep(2);
  };

  const handleDotPress = (index: number) => {
    scrollViewRef.current?.scrollTo({
      x: index * width,
      animated: true,
    });
    setCurrentStep(index);
  };

  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
    } catch {
      // Ignore storage write failures
    }
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 8, 16),
          paddingBottom: Math.max(insets.bottom + 16, 28),
        },
      ]}
    >
      <ParticleBackground nodeCount={14} />

      {/* Top Bar with Brand & Skip Option */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <AppLogo
            size={32}
            elevated
            wordmarkStyle={styles.topBrandText}
          />
        </View>
        {currentStep < 2 && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSkip}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>SKIP</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal Swipeable & Slide-Animated Pages */}
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {slides.map((slide, idx) => {
          const inputRange = [
            (idx - 1) * width,
            idx * width,
            (idx + 1) * width,
          ];

          const visualScale = scrollX.interpolate({
            inputRange,
            outputRange: [0.88, 1, 0.88],
            extrapolate: 'clamp',
          });

          const visualOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.35, 1, 0.35],
            extrapolate: 'clamp',
          });

          const textTranslateY = scrollX.interpolate({
            inputRange,
            outputRange: [12, 0, 12],
            extrapolate: 'clamp',
          });

          return (
            <View key={slide.id} style={[styles.slide, { width }]}>
              <Animated.View
                style={[
                  styles.visualContainer,
                  {
                    transform: [{ scale: visualScale }],
                    opacity: visualOpacity,
                  },
                ]}
              >
                {slide.visual}
              </Animated.View>

              <Animated.View
                style={[
                  styles.slideTextContainer,
                  {
                    transform: [{ translateY: textTranslateY }],
                  },
                ]}
              >
                {slide.techLabel && (
                  <View style={styles.techLabelRow}>
                    <Text style={styles.cyanBullet}>●</Text>
                    <Text style={styles.techLabelText}>{slide.techLabel}</Text>
                  </View>
                )}

                <Text style={styles.heading}>{slide.heading}</Text>
                <Text style={styles.subheading}>{slide.subheading}</Text>
              </Animated.View>
            </View>
          );
        })}
      </Animated.ScrollView>

      {/* Persistent Bottom Footer */}
      <View style={styles.footerSection}>
        <View style={styles.dotsContainer}>
          {[0, 1, 2].map((idx) => {
            const dotWidth = scrollX.interpolate({
              inputRange: [(idx - 1) * width, idx * width, (idx + 1) * width],
              outputRange: [6, 24, 6],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange: [(idx - 1) * width, idx * width, (idx + 1) * width],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });

            return (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.7}
                onPress={() => handleDotPress(idx)}
                hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
              >
                <Animated.View
                  style={[
                    styles.dot,
                    styles.dotActiveColor,
                    {
                      width: dotWidth,
                      opacity: dotOpacity,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {currentStep < 2 ? (
          <Button
            title={currentStep === 0 ? 'GET STARTED' : 'NEXT'}
            variant="primary"
            size="lg"
            onPress={handleNext}
            style={styles.actionButton}
          />
        ) : (
          <Button
            title="CONTINUE"
            variant="gradient"
            size="lg"
            onPress={handleContinue}
            style={styles.actionButton}
          />
        )}
      </View>
    </View>
  );
};

type OnboardingStyles = ReturnType<typeof createStyles>;

const ScreenOneVisual: React.FC<{
  colors: ThemeColors;
  styles: OnboardingStyles;
}> = ({ colors, styles }) => {
  const CX = 130;
  const CY = 115;

  const satellites = [
    { label: 'Aarav', color: colors.green, initial: 'A', x: 130, y: 32 },
    { label: 'Priya', color: colors.purple, initial: 'P', x: 202, y: 88 },
    { label: 'Sneha', color: colors.danger, initial: 'S', x: 182, y: 175 },
    { label: 'You', color: colors.cyan, initial: 'Y', x: 78, y: 175 },
    { label: 'Rohit', color: colors.amber, initial: 'R', x: 58, y: 85 },
  ];

  return (
    <View style={styles.graphicBox}>
      <OrbitalNetworkSvg style={StyleSheet.absoluteFill} />

      <View style={[styles.centerCoreWrapper, { left: CX - 22, top: CY - 22 }]}>
        <View style={styles.centerGlowRing}>
          <View style={styles.centerCoreDot} />
        </View>
      </View>

      {satellites.map((node, i) => (
        <View
          key={i}
          style={[
            styles.satelliteItem,
            { left: node.x - 18, top: node.y - 18 },
          ]}
        >
          <View
            style={[
              styles.satelliteCircle,
              {
                borderColor: node.color,
                backgroundColor: `${node.color}15`,
              },
            ]}
          >
            <Text style={[styles.satelliteInitialText, { color: node.color }]}>
              {node.initial}
            </Text>
          </View>
          <Text style={styles.satelliteLabelText}>{node.label}</Text>
        </View>
      ))}
    </View>
  );
};

const ScreenTwoVisual: React.FC<{
  colors: ThemeColors;
  styles: OnboardingStyles;
}> = ({ colors, styles }) => {
  const flows = [
    {
      from: 'Aarav',
      to: 'Priya',
      amount: '₹1,200',
      fromColor: colors.cyan,
      toColor: colors.purple,
    },
    {
      from: 'You',
      to: 'Aarav',
      amount: '₹850',
      fromColor: colors.green,
      toColor: colors.cyan,
    },
    {
      from: 'Rohit',
      to: 'You',
      amount: '₹1,000',
      fromColor: colors.amber,
      toColor: colors.green,
    },
  ];

  return (
    <View style={styles.flowListBox}>
      {flows.map(({ from, to, amount, fromColor, toColor }, i) => (
        <View key={i} style={styles.flowCard}>
          <View
            style={[
              styles.flowAvatar,
              { borderColor: fromColor, backgroundColor: `${fromColor}15` },
            ]}
          >
            <Text style={[styles.flowAvatarText, { color: fromColor }]}>
              {from[0]}
            </Text>
          </View>

          <View style={styles.flowCenter}>
            <Text style={styles.flowNames}>
              {from} <Text style={styles.flowArrow}>→</Text> {to}
            </Text>
          </View>

          <Text style={styles.flowAmount}>{amount}</Text>

          <View
            style={[
              styles.flowAvatar,
              { borderColor: toColor, backgroundColor: `${toColor}15` },
            ]}
          >
            <Text style={[styles.flowAvatarText, { color: toColor }]}>
              {to[0]}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const ScreenThreeVisual: React.FC<{ styles: OnboardingStyles }> = ({
  styles,
}) => {
  return (
    <View style={styles.settlementContainer}>
      <View style={styles.beforeCard}>
        <Text style={styles.beforeLabel}>BEFORE</Text>
        <Text style={styles.transactionCountText}>4  TRANSACTIONS</Text>
        <View style={styles.barsRow}>
          {[0, 1, 2, 3].map((idx) => (
            <View key={idx} style={styles.redBarSegment} />
          ))}
        </View>
      </View>

      <View style={styles.connectorSection}>
        <View style={styles.connectorLineTop} />

        <View style={styles.settlementPill}>
          <Text style={styles.settlementPillDot}>●</Text>
          <Text style={styles.settlementPillText}>SETTLEMENT ENGINE</Text>
          <Text style={styles.settlementPillDot}>●</Text>
        </View>

        <View style={styles.connectorLineMid} />
        <Text style={styles.connectorArrow}>↓</Text>
        <View style={styles.connectorLineBottom} />
      </View>

      <View style={styles.afterCard}>
        <Text style={styles.afterLabel}>AFTER</Text>
        <Text style={styles.transactionCountText}>2  TRANSACTIONS</Text>
        <View style={styles.barsRow}>
          <View style={styles.greenBarSegment} />
          <View style={styles.greenBarSegment} />
          <View style={styles.fadedBarSegment} />
          <View style={styles.fadedBarSegment} />
        </View>
      </View>

      <View style={styles.optimizedPill}>
        <Text style={styles.optimizedDot}>●</Text>
        <Text style={styles.optimizedText}>
          SETTLEMENT ENGINE  ●  OPTIMIZED
        </Text>
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors, displayFont: string) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
      justifyContent: 'space-between',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingBottom: 4,
      zIndex: 10,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    topBrandText: {
      fontFamily: displayFont,
      fontSize: 15,
      fontWeight: '800',
      color: colors.textPrimary,
      letterSpacing: 1.5,
    },
    skipButton: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 6,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
    },
    skipText: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      fontWeight: '700',
      color: colors.cyan,
      letterSpacing: 1.5,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      alignItems: 'stretch',
    },
    slide: {
      flex: 1,
      paddingHorizontal: 24,
      justifyContent: 'space-between',
    },
    visualContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 10,
    },
    slideTextContainer: {
      paddingBottom: 14,
    },
    footerSection: {
      paddingHorizontal: 24,
      paddingTop: 8,
    },
    techLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    cyanBullet: {
      color: colors.cyan,
      fontSize: 8,
      marginRight: 6,
    },
    techLabelText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.8,
      color: colors.cyan,
      fontWeight: '600',
    },
    heading: {
      fontFamily: displayFont,
      fontSize: 34,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: 0.2,
      marginBottom: 8,
      lineHeight: 40,
    },
    subheading: {
      fontFamily: Typography.family.body,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    dotsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 20,
    },
    dot: {
      height: 3.5,
      borderRadius: 2,
    },
    dotActiveColor: {
      backgroundColor: colors.cyan,
    },
    actionButton: {
      marginBottom: 4,
    },

    // Screen 1 styles
    graphicBox: {
      width: 260,
      height: 230,
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerCoreWrapper: {
      position: 'absolute',
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerGlowRing: {
      width: 44,
      height: 44,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: colors.cyan,
      backgroundColor: colors.cyanSurfaceStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerCoreDot: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: colors.cyan,
    },
    satelliteItem: {
      position: 'absolute',
      alignItems: 'center',
      width: 36,
    },
    satelliteCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    satelliteInitialText: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
    },
    satelliteLabelText: {
      fontFamily: Typography.family.body,
      fontSize: 9,
      color: colors.textSecondary,
      marginTop: 3,
      textAlign: 'center',
    },

    // Screen 2 styles
    flowListBox: {
      width: '100%',
      gap: 12,
    },
    flowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      gap: 10,
    },
    flowAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    flowAvatarText: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
    },
    flowCenter: {
      flex: 1,
    },
    flowNames: {
      fontFamily: Typography.family.body,
      fontSize: 12,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    flowArrow: {
      color: colors.textMuted,
    },
    flowAmount: {
      fontFamily: Typography.family.mono,
      fontSize: 14,
      fontWeight: '700',
      color: colors.cyan,
    },

    // Screen 3 styles
    settlementContainer: {
      width: '100%',
      alignItems: 'center',
    },
    beforeCard: {
      width: '100%',
      paddingVertical: 14,
      paddingHorizontal: 16,
      backgroundColor: colors.card,
      borderColor: colors.dangerBorder,
      borderWidth: 1,
      borderRadius: 14,
    },
    beforeLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      letterSpacing: 1.5,
      color: colors.danger,
      fontWeight: '700',
      marginBottom: 4,
    },
    transactionCountText: {
      fontFamily: Typography.family.mono,
      fontSize: 22,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: 0.5,
      marginBottom: 12,
    },
    barsRow: {
      flexDirection: 'row',
      gap: 5,
    },
    redBarSegment: {
      flex: 1,
      height: 3.5,
      borderRadius: 2,
      backgroundColor: colors.danger,
      opacity: 0.75,
    },
    connectorSection: {
      alignItems: 'center',
      marginVertical: 4,
    },
    connectorLineTop: {
      width: 1,
      height: 14,
      backgroundColor: colors.cyanBorder,
    },
    settlementPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 8,
      borderColor: colors.purpleBorder,
      borderWidth: 1,
      backgroundColor: colors.purpleSurface,
    },
    settlementPillDot: {
      fontSize: 6,
      color: colors.purple,
    },
    settlementPillText: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.5,
      color: colors.purple,
      fontWeight: '700',
    },
    connectorLineMid: {
      width: 1,
      height: 10,
      backgroundColor: colors.cyanBorder,
    },
    connectorArrow: {
      color: colors.cyan,
      fontSize: 13,
      lineHeight: 14,
    },
    connectorLineBottom: {
      width: 1,
      height: 10,
      backgroundColor: colors.cyanBorder,
    },
    afterCard: {
      width: '100%',
      paddingVertical: 14,
      paddingHorizontal: 16,
      backgroundColor: colors.card,
      borderColor: colors.greenBorder,
      borderWidth: 1,
      borderRadius: 14,
    },
    afterLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      letterSpacing: 1.5,
      color: colors.green,
      fontWeight: '700',
      marginBottom: 4,
    },
    greenBarSegment: {
      flex: 1,
      height: 3.5,
      borderRadius: 2,
      backgroundColor: colors.green,
    },
    fadedBarSegment: {
      flex: 1,
      height: 3.5,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    optimizedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 5,
      paddingHorizontal: 14,
      borderRadius: 6,
      borderColor: colors.greenBorder,
      borderWidth: 1,
      backgroundColor: colors.greenSurface,
      marginTop: 14,
    },
    optimizedDot: {
      fontSize: 6,
      color: colors.green,
    },
    optimizedText: {
      fontFamily: Typography.family.mono,
      fontSize: 8.5,
      letterSpacing: 1.4,
      color: colors.green,
      fontWeight: '700',
    },
  });
