import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { Colors } from '../../theme/Colors';
import { IconProps } from './types';

const strokeProps = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const FriendsGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle cx="8" cy="8.5" r="3" stroke={c} strokeWidth="1.75" />
      <Circle cx="16.5" cy="9.5" r="2.5" stroke={accentColor} strokeWidth="1.75" />
      <Path
        d="M3 19C3 15.8 5.2 14 8 14C10.8 14 13 15.8 13 19"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path
        d="M14 14.5C14.7 14.2 15.6 14 16.5 14C19 14 21 15.6 21 18.5"
        stroke={accentColor}
        strokeWidth="1.75"
        {...strokeProps}
      />
    </Svg>
  );
};

export const TravelGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon
        points="21,3 14,21 11,13 3,10"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Line
        x1="21"
        y1="3"
        x2="11"
        y2="13"
        stroke={accentColor}
        strokeWidth="1.6"
        {...strokeProps}
      />
      <Circle cx="11" cy="13" r="1.4" fill={c} />
    </Svg>
  );
};

export const HomeGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M3 10.5L12 3.5L21 10.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Path
        d="M5.5 9.5V19.5C5.5 20.1 5.9 20.5 6.5 20.5H17.5C18.1 20.5 18.5 20.1 18.5 19.5V9.5"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path
        d="M9.8 20.5V14.5C9.8 13.9 10.2 13.5 10.8 13.5H13.2C13.8 13.5 14.2 13.9 14.2 14.5V20.5"
        stroke={accentColor}
        strokeWidth="1.7"
        {...strokeProps}
      />
    </Svg>
  );
};

export const CoupleGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle cx="9.2" cy="12" r="5" stroke={c} strokeWidth="1.75" />
      <Circle cx="14.8" cy="12" r="5" stroke={accentColor} strokeWidth="1.75" />
      <Circle cx="12" cy="12" r="1.4" fill={Colors.green} />
    </Svg>
  );
};

export const FamilyGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Circle cx="7" cy="8" r="2.4" stroke={c} strokeWidth="1.7" />
      <Circle cx="17" cy="8" r="2.4" stroke={c} strokeWidth="1.7" />
      <Circle cx="12" cy="11.5" r="2" stroke={accentColor} strokeWidth="1.7" />
      <Path
        d="M3 19C3 16.2 4.8 14.5 7 14.5C8.1 14.5 9 14.9 9.7 15.6"
        stroke={c}
        strokeWidth="1.7"
        {...strokeProps}
      />
      <Path
        d="M21 19C21 16.2 19.2 14.5 17 14.5C15.9 14.5 15 14.9 14.3 15.6"
        stroke={c}
        strokeWidth="1.7"
        {...strokeProps}
      />
      <Path
        d="M8.8 19.5C8.8 17.3 10.2 16 12 16C13.8 16 15.2 17.3 15.2 19.5"
        stroke={accentColor}
        strokeWidth="1.7"
        {...strokeProps}
      />
    </Svg>
  );
};

export const OfficeGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Rect x="3" y="7" width="18" height="13" rx="2.5" stroke={c} strokeWidth="1.75" />
      <Path
        d="M8.5 7V5C8.5 4.2 9.2 3.5 10 3.5H14C14.8 3.5 15.5 4.2 15.5 5V7"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path d="M3 12.5H21" stroke={c} strokeWidth="1.4" strokeOpacity="0.6" />
      <Circle cx="12" cy="12.5" r="1.5" fill={accentColor} />
    </Svg>
  );
};

export const OtherGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon
        points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Circle cx="12" cy="12" r="2.6" stroke={accentColor} strokeWidth="1.6" />
      <Circle cx="12" cy="12" r="1" fill={accentColor} />
    </Svg>
  );
};

export const DiningGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M6 3.5V10.5C6 12 7.2 13 8.5 13C9.8 13 11 12 11 10.5V3.5"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Line x1="8.5" y1="3.5" x2="8.5" y2="20.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Path d="M17.5 3.5V20.5" stroke={accentColor} strokeWidth="1.75" {...strokeProps} />
      <Path
        d="M17.5 3.5C15.5 4.5 14.5 7 14.5 10C14.5 11.8 15.8 13 17.5 13"
        stroke={accentColor}
        strokeWidth="1.75"
        {...strokeProps}
      />
    </Svg>
  );
};

export const PartyGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Circle cx="18.5" cy="5.5" r="1.3" fill={Colors.green} />
      <Circle cx="5.5" cy="18.5" r="1.3" fill={accentColor} />
      <Circle cx="12" cy="12" r="1.5" fill={accentColor} />
    </Svg>
  );
};

export const VaultGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon
        points="12,2.5 20,7.2 20,16.8 12,21.5 4,16.8 4,7.2"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Polygon
        points="12,7 16,12 12,17 8,12"
        stroke={accentColor}
        strokeWidth="1.6"
        {...strokeProps}
      />
      <Circle cx="12" cy="12" r="1.4" fill={accentColor} />
    </Svg>
  );
};

export const RoadtripGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M5 11L7 5.8C7.3 5 8 4.5 8.8 4.5H15.2C16 4.5 16.7 5 17 5.8L19 11"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Rect x="3.5" y="11" width="17" height="6.5" rx="2" stroke={c} strokeWidth="1.75" />
      <Line x1="6" y1="17.5" x2="6" y2="19.5" stroke={c} strokeWidth="1.8" {...strokeProps} />
      <Line x1="18" y1="17.5" x2="18" y2="19.5" stroke={c} strokeWidth="1.8" {...strokeProps} />
      <Circle cx="7" cy="14.2" r="1.2" fill={accentColor} />
      <Circle cx="17" cy="14.2" r="1.2" fill={accentColor} />
    </Svg>
  );
};

export const SportsGroupIcon: React.FC<IconProps> = ({
  size = 20,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M7 4.5H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4.5Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path
        d="M7 6.5H4.5C4 6.5 3.5 7 3.5 7.5V9C3.5 10.5 4.8 11.5 6.5 11.5H7"
        stroke={c}
        strokeWidth="1.6"
        {...strokeProps}
      />
      <Path
        d="M17 6.5H19.5C20 6.5 20.5 7 20.5 7.5V9C20.5 10.5 19.2 11.5 17.5 11.5H17"
        stroke={c}
        strokeWidth="1.6"
        {...strokeProps}
      />
      <Line x1="12" y1="15" x2="12" y2="19.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Line x1="8.5" y1="19.5" x2="15.5" y2="19.5" stroke={accentColor} strokeWidth="1.8" {...strokeProps} />
      <Circle cx="12" cy="9.5" r="1.4" fill={accentColor} />
    </Svg>
  );
};
