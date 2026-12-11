import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { Colors } from '../../theme/Colors';
import { IconProps } from './types';

const strokeProps = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

// --- System & UI Icons ---

export const BellIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M6.5 16.5H17.5L16.2 14.3V10.2C16.2 7.8 14.4 6 12 6C9.6 6 7.8 7.8 7.8 10.2V14.3L6.5 16.5Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path
        d="M10.2 18.5C10.6 19.4 11.3 19.8 12 19.8C12.7 19.8 13.4 19.4 13.8 18.5"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Circle cx="12" cy="4.2" r="1.1" fill={accentColor} />
    </Svg>
  );
};

export const WarningIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.danger,
  ...props
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
    <Path d="M12 4L21 19.5H3L12 4Z" stroke={color} strokeWidth="1.75" {...strokeProps} />
    <Line x1="12" y1="10" x2="12" y2="14" stroke={color} strokeWidth="1.8" {...strokeProps} />
    <Circle cx="12" cy="16.8" r="1" fill={color} />
  </Svg>
);

export const BoltIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon
        points="13,2.5 5,13.5 11.5,13.5 10.5,21.5 19,10.5 12.5,10.5"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Circle cx="12" cy="12" r="1.2" fill={accentColor} />
    </Svg>
  );
};

export const ShieldIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M12 3L19.5 6V11.8C19.5 16.4 16.3 20 12 21.2C7.7 20 4.5 16.4 4.5 11.8V6L12 3Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path d="M9.2 12.2L11.2 14.2L15 10" stroke={accentColor} strokeWidth="1.8" {...strokeProps} />
    </Svg>
  );
};

export const ReceiptIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M6 3.5H18V20.5L15 18.8L12 20.5L9 18.8L6 20.5V3.5Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Line x1="9" y1="8.5" x2="15" y2="8.5" stroke={accentColor} strokeWidth="1.7" {...strokeProps} />
      <Line
        x1="9"
        y1="12.5"
        x2="15"
        y2="12.5"
        stroke={c}
        strokeWidth="1.6"
        strokeOpacity="0.7"
        {...strokeProps}
      />
    </Svg>
  );
};

export const TransferIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M5 8.5H19L15.8 5.2" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Path d="M19 15.5H5L8.2 18.8" stroke={accentColor} strokeWidth="1.75" {...strokeProps} />
    </Svg>
  );
};

// --- Expense Category Icons ---

export const FoodIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M6.5 3.5V10.5C6.5 12 7.5 13 8.8 13C10.1 13 11 12 11 10.5V3.5"
        stroke={c}
        strokeWidth="1.7"
        {...strokeProps}
      />
      <Line x1="8.8" y1="3.5" x2="8.8" y2="20.5" stroke={c} strokeWidth="1.7" {...strokeProps} />
      <Path d="M17 3.5V20.5" stroke={accentColor} strokeWidth="1.7" {...strokeProps} />
      <Path
        d="M17 3.5C15 4.5 14 7 14 10C14 11.8 15.3 13 17 13"
        stroke={accentColor}
        strokeWidth="1.7"
        {...strokeProps}
      />
    </Svg>
  );
};

export const DrinksIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M5 9.5H15.5V15C15.5 17.8 13.3 20 10.5 20H10C7.2 20 5 17.8 5 15V9.5Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Path
        d="M15.5 11H17.5C18.9 11 20 12.1 20 13.5C20 14.9 18.9 16 17.5 16H15.5"
        stroke={c}
        strokeWidth="1.7"
        {...strokeProps}
      />
      <Line x1="8.5" y1="4.5" x2="8.5" y2="6.5" stroke={accentColor} strokeWidth="1.7" {...strokeProps} />
      <Line x1="12" y1="4" x2="12" y2="6.5" stroke={accentColor} strokeWidth="1.7" {...strokeProps} />
    </Svg>
  );
};

export const GroceriesIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M3.5 5H6L8.2 15H17.8L20 8H7" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Circle cx="9.5" cy="18.5" r="1.4" stroke={accentColor} strokeWidth="1.6" />
      <Circle cx="16.5" cy="18.5" r="1.4" stroke={accentColor} strokeWidth="1.6" />
    </Svg>
  );
};

export const ShoppingIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M5.5 8.5H18.5L17.5 20H6.5L5.5 8.5Z" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Path
        d="M8.8 8.5V6.8C8.8 5 10.2 3.6 12 3.6C13.8 3.6 15.2 5 15.2 6.8V8.5"
        stroke={accentColor}
        strokeWidth="1.75"
        {...strokeProps}
      />
    </Svg>
  );
};

export const EntertainmentIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Rect x="3.5" y="5" width="17" height="14" rx="2.5" stroke={c} strokeWidth="1.75" />
      <Polygon points="10,9 15.5,12 10,15" stroke={accentColor} strokeWidth="1.7" {...strokeProps} />
    </Svg>
  );
};

export const TravelExpenseIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon points="21,3 14,21 11,13 3,10" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Line x1="21" y1="3" x2="11" y2="13" stroke={accentColor} strokeWidth="1.6" {...strokeProps} />
    </Svg>
  );
};

export const ServicesIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M14.7 6.3A4.5 4.5 0 0 0 9 11.7L4.3 16.4A1.5 1.5 0 0 0 6.4 18.5L11.1 13.8A4.5 4.5 0 0 0 16.5 8.1L14.2 10.4L12.4 8.6L14.7 6.3Z"
        stroke={c}
        strokeWidth="1.75"
        {...strokeProps}
      />
      <Circle cx="16.5" cy="16.5" r="1.3" fill={accentColor} />
    </Svg>
  );
};

export const RentIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path d="M3.5 10.5L12 3.5L20.5 10.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Path d="M6 9.5V19.5H18V9.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Rect x="10" y="14" width="4" height="5.5" stroke={accentColor} strokeWidth="1.6" />
    </Svg>
  );
};

export const GeneralIcon: React.FC<IconProps> = ReceiptIcon;

// --- Payment Method Icons ---

export const UpiIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Rect x="6.5" y="3" width="11" height="18" rx="2.2" stroke={c} strokeWidth="1.75" />
      <Line x1="10" y1="17.5" x2="14" y2="17.5" stroke={accentColor} strokeWidth="1.8" {...strokeProps} />
      <Path d="M10.5 9L13.5 11.5L10.5 14" stroke={accentColor} strokeWidth="1.6" {...strokeProps} />
    </Svg>
  );
};

export const CashIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.green,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Rect x="3" y="6" width="18" height="12" rx="2" stroke={c} strokeWidth="1.75" />
      <Circle cx="12" cy="12" r="2.6" stroke={accentColor} strokeWidth="1.7" />
      <Circle cx="6.5" cy="12" r="0.9" fill={c} />
      <Circle cx="17.5" cy="12" r="0.9" fill={c} />
    </Svg>
  );
};

export const BankIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.purple,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Polygon points="12,3.5 20.5,8 3.5,8" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Line x1="6" y1="10" x2="6" y2="17" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Line x1="12" y1="10" x2="12" y2="17" stroke={accentColor} strokeWidth="1.75" {...strokeProps} />
      <Line x1="18" y1="10" x2="18" y2="17" stroke={c} strokeWidth="1.75" {...strokeProps} />
      <Line x1="3.5" y1="19.5" x2="20.5" y2="19.5" stroke={c} strokeWidth="1.75" {...strokeProps} />
    </Svg>
  );
};

export const CardIcon: React.FC<IconProps> = ({
  size = 18,
  color = Colors.cyan,
  accentColor = Colors.amber,
  isActive,
  ...props
}) => {
  const c = isActive ? Colors.cyan : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Rect x="3" y="5.5" width="18" height="13" rx="2.2" stroke={c} strokeWidth="1.75" />
      <Line x1="3" y1="10" x2="21" y2="10" stroke={c} strokeWidth="1.6" />
      <Rect x="6" y="13" width="4" height="2.5" rx="0.6" fill={accentColor} />
    </Svg>
  );
};
