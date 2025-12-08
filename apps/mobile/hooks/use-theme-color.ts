/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 *
 * @deprecated Use useTheme from @miru/shared/design-system instead
 */

import { useTheme } from '@miru/shared/design-system';

type ColorKey = 'text' | 'background' | 'tint' | 'icon';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: ColorKey
) {
  const { colors, isDark } = useTheme();
  const theme = isDark ? 'dark' : 'light';
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }

  // Map old color names to new theme colors
  switch (colorName) {
    case 'text':
      return colors.text;
    case 'background':
      return colors.background;
    case 'tint':
      return colors.primary;
    case 'icon':
      return colors.icon;
    default:
      return colors.text;
  }
}
