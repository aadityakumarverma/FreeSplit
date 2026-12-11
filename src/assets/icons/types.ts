import { SvgProps } from 'react-native-svg';

export interface IconProps extends SvgProps {
  size?: number;
  color?: string;
  accentColor?: string;
  isActive?: boolean;
}
