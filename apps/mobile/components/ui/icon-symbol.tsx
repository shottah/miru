// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.left': 'chevron-left',
  'chevron.right': 'chevron-right',
  'chevron.up': 'expand-less',
  'chevron.down': 'expand-more',
  'magnifyingglass': 'search',
  'books.vertical.fill': 'library-books',
  'books.vertical': 'library-books',
  'person.fill': 'person',
  'person.crop.circle': 'account-circle',
  'person.badge.plus': 'person-add',
  'person.2.fill': 'people',
  'person.crop.circle.badge.xmark': 'person-remove',
  'gearshape.fill': 'settings',
  'bell.fill': 'notifications',
  'lock.fill': 'lock',
  'paintbrush.fill': 'brush',
  'doc.on.doc.fill': 'content-copy',
  'rectangle.portrait.and.arrow.right': 'logout',
  'checkmark': 'check',
  'checkmark.circle.fill': 'check-circle',
  'xmark': 'close',
  'xmark.circle.fill': 'cancel',
  'arrow.up': 'arrow-upward',
  'arrow.down': 'arrow-downward',
  'arrow.left': 'arrow-back',
  'line.3.horizontal.decrease': 'sort',
  'line.3.horizontal.decrease.circle.fill': 'filter-list',
  'qrcode': 'qr-code',
  'qrcode.viewfinder': 'qr-code-scanner',
  'square.and.arrow.up': 'share',
  'clock': 'access-time',
  'clock.fill': 'schedule',
  'trophy.fill': 'emoji-events',
  'line.3.horizontal': 'drag-handle',
  'pencil': 'edit',
  'star.fill': 'star',
  'plus': 'add',
  'photo': 'photo',
  // Interaction icons
  'heart.fill': 'favorite',
  'eye.fill': 'visibility',
  'bookmark.fill': 'bookmark',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
