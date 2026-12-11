import React from 'react';
import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg';
import { IconProps } from './types';

export const FreeSplitLogoSvg: React.FC<IconProps> = ({
  size = 68,
  ...props
}) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" {...props}>
    <Circle
      cx="24"
      cy="24"
      r="22"
      stroke="#00D9FF"
      strokeWidth="1.2"
      strokeOpacity="0.35"
    />
    <Circle
      cx="24"
      cy="11"
      r="4.5"
      fill="#02060B"
      stroke="#7C3CFF"
      strokeWidth="1.6"
    />
    <Circle cx="24" cy="11" r="2" fill="#7C3CFF" />
    <Circle
      cx="13"
      cy="27"
      r="5"
      fill="#02060B"
      stroke="#00D9FF"
      strokeWidth="1.6"
    />
    <Circle cx="13" cy="27" r="2.2" fill="#00D9FF" />
    <Circle
      cx="35"
      cy="27"
      r="5"
      fill="#02060B"
      stroke="#00F5A0"
      strokeWidth="1.6"
    />
    <Circle cx="35" cy="27" r="2.2" fill="#00F5A0" />
    <Line
      x1="18"
      y1="27"
      x2="30"
      y2="27"
      stroke="#00D9FF"
      strokeWidth="1"
      strokeOpacity="0.5"
    />
    <Line
      x1="15"
      y1="23"
      x2="22"
      y2="15"
      stroke="#7C3CFF"
      strokeWidth="1"
      strokeOpacity="0.5"
    />
    <Line
      x1="33"
      y1="23"
      x2="26"
      y2="15"
      stroke="#7C3CFF"
      strokeWidth="1"
      strokeOpacity="0.5"
    />
    <Polygon
      points="24,23 27.5,27 24,31 20.5,27"
      fill="none"
      stroke="#00D9FF"
      strokeWidth="0.9"
      strokeOpacity="0.5"
    />
    <Circle cx="24" cy="27" r="1.5" fill="#00D9FF" fillOpacity="0.85" />
  </Svg>
);

export const GoogleSvgIcon: React.FC<IconProps> = ({
  size = 20,
  ...props
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
    <Path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
    />
    <Path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.24 21.31 7.31 24 12 24z"
    />
    <Path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
    />
    <Path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.69 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </Svg>
);

export const OrbitalNetworkSvg: React.FC<IconProps> = (props) => (
  <Svg width={260} height={230} viewBox="0 0 260 230" fill="none" {...props}>
    <Circle
      cx={130}
      cy={115}
      r={90}
      stroke="rgba(0, 217, 255, 0.12)"
      strokeWidth={1}
    />
    <Circle
      cx={130}
      cy={115}
      r={55}
      stroke="rgba(0, 217, 255, 0.08)"
      strokeWidth={0.8}
      strokeDasharray="4 4"
    />
    <Line
      x1={130}
      y1={115}
      x2={130}
      y2={32}
      stroke="rgba(0, 217, 255, 0.22)"
      strokeWidth={0.9}
      strokeDasharray="3 3"
    />
    <Line
      x1={130}
      y1={115}
      x2={202}
      y2={88}
      stroke="rgba(0, 217, 255, 0.22)"
      strokeWidth={0.9}
      strokeDasharray="3 3"
    />
    <Line
      x1={130}
      y1={115}
      x2={182}
      y2={175}
      stroke="rgba(0, 217, 255, 0.22)"
      strokeWidth={0.9}
      strokeDasharray="3 3"
    />
    <Line
      x1={130}
      y1={115}
      x2={78}
      y2={175}
      stroke="rgba(0, 217, 255, 0.22)"
      strokeWidth={0.9}
      strokeDasharray="3 3"
    />
    <Line
      x1={130}
      y1={115}
      x2={58}
      y2={85}
      stroke="rgba(0, 217, 255, 0.22)"
      strokeWidth={0.9}
      strokeDasharray="3 3"
    />
    <Circle cx={100} cy={60} r={2} fill="#00F5A0" fillOpacity={0.6} />
    <Circle cx={220} cy={65} r={1.5} fill="#7C3CFF" fillOpacity={0.5} />
    <Circle cx={105} cy={140} r={2} fill="#00F5A0" fillOpacity={0.5} />
  </Svg>
);
