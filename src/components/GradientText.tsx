import React from 'react';
import { Text, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../contexts/ThemeContext';

interface GradientTextProps {
  children: string;
  style?: TextStyle;
  colors?: readonly [string, string, ...string[]];
  useGradient?: boolean;
}

const GradientText: React.FC<GradientTextProps> = ({ 
  children, 
  style, 
  colors: customColors,
  useGradient = true 
}) => {
  const { colors, isDark } = useTheme();
  
  if (!useGradient || isDark) {
    return <Text style={[style, { color: colors.text.primary }]}>{children}</Text>;
  }

  const gradientColors: readonly [string, string, ...string[]] = customColors || [colors.primary, colors.info] as const;

  return (
    <MaskedView
      maskElement={
        <Text style={style}>{children}</Text>
      }
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );
};

export default GradientText;