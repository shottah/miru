/**
 * Miru Design System - Feature Components
 *
 * Miru-specific feature components built on the design system primitives.
 * These components are tailored for the anime tracking app's unique needs.
 *
 * @example
 * ```tsx
 * import {
 *   // Anime features
 *   AnimeCard,
 *   StarRatingBadge,
 *   InteractionBadge,
 *   SearchBar,
 *   FilterBar,
 *
 *   // Settings features
 *   SettingsRow,
 *   SettingsSection,
 *   ThemePicker,
 *   ProfileHeader,
 *
 *   // Library features
 *   SortPill,
 *   SortPillBar,
 *
 *   // Collections features
 *   RankBadge,
 *   CollectionSlot,
 * } from '@miru/shared/design-system/features';
 * ```
 */

// ============================================================================
// Anime Features
// ============================================================================

export {
  // Star Rating
  StarRatingBadge,
  type StarRatingBadgeProps,
  type StarRatingBadgeSize,
  type ScoreFormat,

  // Interaction Badge
  InteractionBadge,
  LikedBadge,
  WatchedBadge,
  WatchlistBadge,
  type InteractionBadgeProps,
  type InteractionBadgeMode,
  type InteractionBadgeSize,
  type UserInteractions,

  // Anime Card
  AnimeCard,
  type AnimeCardProps,
  type AnimeCardSize,
  type AnimeMedia,

  // Search Bar
  SearchBar,
  type SearchBarProps,

  // Filter Bar
  FilterBar,
  GenreFilterBar,
  StatusFilterBar,
  type FilterBarProps,
  type FilterItem,
} from "./anime";

// ============================================================================
// Settings Features
// ============================================================================

export {
  // Settings Row
  SettingsRow,
  type SettingsRowProps,

  // Settings Section
  SettingsSection,
  type SettingsSectionProps,

  // Theme Picker
  ThemePicker,
  ThemeToggle,
  DarkModeToggle,
  type ThemePickerProps,

  // Profile Header
  ProfileHeader,
  type ProfileHeaderProps,
  type ProfileHeaderLayout,
} from "./settings";

// ============================================================================
// Library Features
// ============================================================================

export {
  // Sort Pill
  SortPill,
  useSortDirection,
  getNextSortDirection,
  type SortPillProps,
  type SortDirection,

  // Sort Pill Bar
  SortPillBar,
  useSortPillBar,
  type SortPillBarProps,
  type SortPillItem,
  type SortState,
} from "./library";

// ============================================================================
// Collections Features
// ============================================================================

export {
  // Rank Badge
  RankBadge,
  GoldBadge,
  SilverBadge,
  BronzeBadge,
  type RankBadgeProps,
  type RankBadgeSize,

  // Collection Slot
  CollectionSlot,
  type CollectionSlotProps,
  type CollectionSlotSize,
  type SlotAnime,
} from "./collections";
