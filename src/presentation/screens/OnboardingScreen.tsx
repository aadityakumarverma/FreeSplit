import React, { useState, useRef } from 'react';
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
import Svg, { Circle, Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Typography } from '../../theme/Typography';
import { Button } from '../components/common/Button';
import { GoogleIcon } from '../components/common/GoogleIcon';
import { ParticleBackground } from '../components/common/ParticleBackground';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAuth } from '../../data/auth/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { signInWithGoogle, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);

  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<any>(null);

  const slides = [
    {
      id: 0,
      visual: <ScreenOneVisual />,
      techLabel: 'FINANCIAL NETWORK INITIALIZING...',
      heading: 'Split smarter.',
      subheading: 'One command center for every shared expense.',
    },
    {
      id: 1,
      visual: <ScreenTwoVisual />,
      techLabel: 'TRANSPARENT BALANCE FLOWS',
      heading: 'Know who owes whom.',
      subheading:
        'FreeSplit keeps every shared payment clear, transparent and easy to understand.',
    },
    {
      id: 2,
      visual: <ScreenThreeVisual />,
      techLabel: 'DEBT MINIMIZATION ENGINE',
      heading: 'Settle with less effort.',
      subheading:
        'FreeSplit optimizes group balances so fewer payments are needed.',
    },
  ];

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

  const handleGoogleLogin = async () => {
    await signInWithGoogle();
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
      {/* Animated Moving Particles Background */}
      <ParticleBackground nodeCount={14} />

      {/* Top Bar with Brand & Skip Option */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Text style={styles.topBrandText}>
            FREE<Text style={styles.topBrandAccent}>SPLIT</Text>
          </Text>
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
              {/* Visual Graphic Area with Scale & Fade Parallax */}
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

              {/* Text and Description Section */}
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

      {/* Persistent Bottom Footer with Dynamic Morphing Progress Dots & Action Button */}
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
                    {
                      width: dotWidth,
                      opacity: dotOpacity,
                      backgroundColor: '#00D9FF',
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Action Buttons: Screen 1 & 2 use NEXT / GET STARTED; Screen 3 uses GOOGLE LOGIN */}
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
            title="CONTINUE WITH GOOGLE"
            icon={<GoogleIcon size={18} />}
            variant="gradient"
            size="lg"
            loading={isLoading}
            onPress={handleGoogleLogin}
            style={styles.actionButton}
          />
        )}
      </View>
    </View>
  );
};

// --- SCREEN 1: Orbital Financial Network (Matches Figma Image 1) ---
const ScreenOneVisual = () => {
  const CX = 130;
  const CY = 115;

  const satellites = [
    { label: 'Aarav', color: '#00F5A0', initial: 'A', x: 130, y: 32 },
    { label: 'Priya', color: '#7C3CFF', initial: 'P', x: 202, y: 88 },
    { label: 'Sneha', color: '#FF4D6D', initial: 'S', x: 182, y: 175 },
    { label: 'You', color: '#00D9FF', initial: 'Y', x: 78, y: 175 },
    { label: 'Rohit', color: '#FFAA00', initial: 'R', x: 58, y: 85 },
  ];

  return (
    <View style={styles.graphicBox}>
      <Svg width={260} height={230} style={StyleSheet.absoluteFill}>
        {/* Outer dashed guide circle */}
        <Circle
          cx={CX}
          cy={CY}
          r={90}
          stroke="rgba(0, 217, 255, 0.12)"
          strokeWidth={1}
          fill="none"
        />

        {/* Inner subtle guide circle */}
        <Circle
          cx={CX}
          cy={CY}
          r={55}
          stroke="rgba(0, 217, 255, 0.08)"
          strokeWidth={0.8}
          strokeDasharray="4 4"
          fill="none"
        />

        {/* Radial dashed lines to satellites */}
        {satellites.map((s, i) => (
          <Line
            key={i}
            x1={CX}
            y1={CY}
            x2={s.x}
            y2={s.y}
            stroke="rgba(0, 217, 255, 0.22)"
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
        ))}

        {/* Faint ambient micro-nodes */}
        <Circle cx={100} cy={60} r={2} fill="#00F5A0" fillOpacity={0.6} />
        <Circle cx={220} cy={65} r={1.5} fill="#7C3CFF" fillOpacity={0.5} />
        <Circle cx={105} cy={140} r={2} fill="#00F5A0" fillOpacity={0.5} />
      </Svg>

      {/* Central Glowing Cyan Ring Core */}
      <View style={[styles.centerCoreWrapper, { left: CX - 22, top: CY - 22 }]}>
        <View style={styles.centerGlowRing}>
          <View style={styles.centerCoreDot} />
        </View>
      </View>

      {/* Satellite Node Badges */}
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

// --- SCREEN 2: Balance Flows ---
const ScreenTwoVisual = () => {
  const flows = [
    { from: 'Aarav', to: 'Priya', amount: '₹1,200', fromColor: '#00D9FF', toColor: '#7C3CFF' },
    { from: 'You', to: 'Aarav', amount: '₹850', fromColor: '#00F5A0', toColor: '#00D9FF' },
    { from: 'Rohit', to: 'You', amount: '₹1,000', fromColor: '#FFAA00', toColor: '#00F5A0' },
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

// --- SCREEN 3: Settlement Engine Comparison (Matches Image 1 Reference) ---
const ScreenThreeVisual = () => {
  return (
    <View style={styles.settlementContainer}>
      {/* BEFORE Box */}
      <View style={styles.beforeCard}>
        <Text style={styles.beforeLabel}>BEFORE</Text>
        <Text style={styles.transactionCountText}>4  TRANSACTIONS</Text>
        <View style={styles.barsRow}>
          {[0, 1, 2, 3].map((idx) => (
            <View key={idx} style={styles.redBarSegment} />
          ))}
        </View>
      </View>

      {/* Intermediate Flow Connector */}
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

      {/* AFTER Box */}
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

      {/* Bottom Status Pill */}
      <View style={styles.optimizedPill}>
        <Text style={styles.optimizedDot}>●</Text>
        <Text style={styles.optimizedText}>SETTLEMENT ENGINE  ●  OPTIMIZED</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#02060B',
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
    fontFamily: Typography.family.display,
    fontSize: 15,
    fontWeight: '800',
    color: '#F4F8FC',
    letterSpacing: 1.5,
  },
  topBrandAccent: {
    color: '#00D9FF',
  },
  skipButton: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 217, 255, 0.08)',
    borderColor: 'rgba(0, 217, 255, 0.25)',
    borderWidth: 1,
  },
  skipText: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#00D9FF',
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
    color: '#00D9FF',
    fontSize: 8,
    marginRight: 6,
  },
  techLabelText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    letterSpacing: 1.8,
    color: '#00D9FF',
    fontWeight: '600',
  },
  heading: {
    fontFamily: Typography.family.display,
    fontSize: 34,
    fontWeight: '700',
    color: '#F4F8FC',
    letterSpacing: 0.2,
    marginBottom: 8,
    lineHeight: 40,
  },
  subheading: {
    fontFamily: Typography.family.body,
    fontSize: 14,
    color: '#8A98A8',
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
    borderColor: '#00D9FF',
    backgroundColor: 'rgba(0, 217, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCoreDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00D9FF',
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
    color: '#8A98A8',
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
    backgroundColor: '#07111C',
    borderColor: '#123043',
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
    color: '#F4F8FC',
  },
  flowArrow: {
    color: '#526273',
  },
  flowAmount: {
    fontFamily: Typography.family.mono,
    fontSize: 14,
    fontWeight: '700',
    color: '#00D9FF',
  },

  // Screen 3: Settlement Engine styles (exact Image 1 match)
  settlementContainer: {
    width: '100%',
    alignItems: 'center',
  },
  beforeCard: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#07111C',
    borderColor: 'rgba(255, 77, 109, 0.28)',
    borderWidth: 1,
    borderRadius: 14,
  },
  beforeLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#FF4D6D',
    fontWeight: '700',
    marginBottom: 4,
  },
  transactionCountText: {
    fontFamily: Typography.family.mono,
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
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
    backgroundColor: 'rgba(255, 77, 109, 0.7)',
  },
  connectorSection: {
    alignItems: 'center',
    marginVertical: 4,
  },
  connectorLineTop: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(0, 217, 255, 0.25)',
  },
  settlementPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderColor: 'rgba(124, 60, 255, 0.45)',
    borderWidth: 1,
    backgroundColor: 'rgba(124, 60, 255, 0.12)',
  },
  settlementPillDot: {
    fontSize: 6,
    color: '#7C3CFF',
  },
  settlementPillText: {
    fontFamily: Typography.family.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: '#7C3CFF',
    fontWeight: '700',
  },
  connectorLineMid: {
    width: 1,
    height: 10,
    backgroundColor: 'rgba(0, 217, 255, 0.25)',
  },
  connectorArrow: {
    color: 'rgba(0, 217, 255, 0.6)',
    fontSize: 13,
    lineHeight: 14,
  },
  connectorLineBottom: {
    width: 1,
    height: 10,
    backgroundColor: 'rgba(0, 217, 255, 0.25)',
  },
  afterCard: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#07111C',
    borderColor: 'rgba(0, 245, 160, 0.35)',
    borderWidth: 1,
    borderRadius: 14,
  },
  afterLabel: {
    fontFamily: Typography.family.mono,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#00F5A0',
    fontWeight: '700',
    marginBottom: 4,
  },
  greenBarSegment: {
    flex: 1,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#00F5A0',
  },
  fadedBarSegment: {
    flex: 1,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(18, 48, 67, 0.55)',
  },
  optimizedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderColor: 'rgba(0, 245, 160, 0.4)',
    borderWidth: 1,
    backgroundColor: 'rgba(0, 245, 160, 0.08)',
    marginTop: 14,
  },
  optimizedDot: {
    fontSize: 6,
    color: '#00F5A0',
  },
  optimizedText: {
    fontFamily: Typography.family.mono,
    fontSize: 8.5,
    letterSpacing: 1.4,
    color: '#00F5A0',
    fontWeight: '700',
  },
});
