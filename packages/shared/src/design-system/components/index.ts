/**
 * Miru Design System - Composite Components Exports
 *
 * Barrel export for all composite components.
 * These components build on primitives to provide ready-to-use UI elements.
 */

// ============================================================================
// Icon
// ============================================================================

export {
  Icon,
  SF_TO_MATERIAL_MAPPING,
  ICON_SIZES,
  type IconProps,
  type IconName,
  type IconSizePreset,
} from "./Icon";

// ============================================================================
// Pressable (Foundation)
// ============================================================================

export {
  Pressable,
  useHapticFeedback,
  type PressableProps,
  type HapticFeedbackType,
} from "./Pressable";

// ============================================================================
// Buttons
// ============================================================================

export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from "./Button";

export {
  IconButton,
  type IconButtonProps,
  type IconButtonVariant,
  type IconButtonSize,
} from "./IconButton";

// ============================================================================
// Status & Selection
// ============================================================================

export {
  Badge,
  type BadgeProps,
  type BadgeVariant,
  type BadgeSize,
} from "./Badge";

export {
  Chip,
  type ChipProps,
  type ChipSize,
} from "./Chip";

export {
  Pill,
  type PillProps,
  type PillDirection,
  type PillSize,
} from "./Pill";

// ============================================================================
// Containers
// ============================================================================

export {
  Card,
  ElevatedCard,
  OutlinedCard,
  FilledCard,
  type CardProps,
  type CardVariant,
} from "./Card";

// ============================================================================
// Inputs
// ============================================================================

export {
  TextInput,
  type TextInputProps,
  type TextInputVariant,
  type TextInputSize,
} from "./TextInput";

export {
  SearchInput,
  type SearchInputProps,
  type SearchInputSize,
} from "./SearchInput";

export {
  Switch,
  type SwitchProps,
  type SwitchSize,
} from "./Switch";

// ============================================================================
// Lists
// ============================================================================

export {
  List,
  type ListProps,
} from "./List";

export {
  ListItem,
  type ListItemProps,
} from "./ListItem";

// ============================================================================
// Avatar
// ============================================================================

export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarSize,
  type AvatarShape,
  type AvatarGroupProps,
} from "./Avatar";
