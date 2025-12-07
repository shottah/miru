# Settings Screen

The Settings screen provides users with access to their profile information, account management, and app configuration options.

## Location

- **Tab**: Settings (4th tab, `person.fill` icon)
- **Route**: `/settings`
- **File**: `apps/mobile/app/(tabs)/settings.tsx`

## Sections

### Profile Header
Displays user information at the top of the screen:
- Avatar with initial fallback (first letter of email)
- Email address
- Member since date

### Account
Account management actions:
- **Sign Out**: Logs the user out and redirects to auth flow

### Coming Soon (Placeholder)
Future settings that are currently disabled:
- **Notifications**: Push notification preferences
- **Privacy**: Profile visibility and data sharing
- **Appearance**: Theme customization (currently follows system)

### Debug (Development Only)
Development tools visible only in `__DEV__` mode:
- **Copy Access Token**: Copies JWT to clipboard for API testing

## Components

Reusable settings components in `apps/mobile/components/settings/`:

| Component | Purpose |
|-----------|---------|
| `SettingsSection` | Section container with title header |
| `SettingsRow` | Pressable row with icon, label, and optional right element |
| `ProfileHeader` | User avatar and info display |

### SettingsRow Props

```typescript
interface SettingsRowProps {
  label: string;
  icon?: string;           // SF Symbol name
  rightElement?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;      // Grays out and disables interaction
  destructive?: boolean;   // Red text color (for sign out, delete, etc.)
  showSeparator?: boolean; // Bottom border (default: true)
}
```

## Future Enhancements

### Phase 2
- Notification preferences (push, email)
- Privacy settings (profile visibility, activity visibility)
- Theme toggle (light/dark/system)

### Phase 3
- Account deletion
- Data export
- Linked accounts management
- Language/region settings
