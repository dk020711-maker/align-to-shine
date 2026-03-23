import { Text as DefaultText, View as DefaultView, StyleSheet } from 'react-native';
import { useColorScheme } from './useColorScheme';
import Colors from '@/constants/Colors';

export type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = ThemeProps & DefaultText['props'];
export type ViewProps = ThemeProps & DefaultView['props'];

export function useThemeColor(
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark,
  props?: { lightColor?: string; darkColor?: string }
) {
  const theme = useColorScheme() ?? 'light';
  const colorFromProps = props?.[theme === 'dark' ? 'darkColor' : 'lightColor'];
  return colorFromProps ?? Colors[theme][colorName];
}

export function Text(props: TextProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const color = useThemeColor('text', { lightColor, darkColor });

  return <DefaultText style={[{ color }, style]} {...otherProps} />;
}

export function View(props: ViewProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor('background', { lightColor, darkColor });

  return <DefaultView style={[{ backgroundColor }, style]} {...otherProps} />;
}

export function Card({ style, ...props }: ViewProps) {
  const backgroundColor = useThemeColor('card');
  const borderColor = useThemeColor('border');
  return (
    <DefaultView
      style={[styles.card, { backgroundColor, borderColor }, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 16,
    borderWidth: 1,
  },
});
