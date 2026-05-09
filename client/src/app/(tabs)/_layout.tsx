/**
 * app/(tabs)/_layout.tsx — The bottom tab navigator.
 *
 * EXPO ROUTER TABS:
 * <Tabs> renders a bottom tab bar automatically. Each <Tabs.Screen> corresponds
 * to a file in this directory (e.g. index.tsx → the Home tab).
 *
 * NAMING CONVENTION:
 * index.tsx becomes the first tab. The name "index" maps to the root of this
 * group, so navigating to /(tabs) shows index.tsx.
 *
 * CUSTOM TAB BAR:
 * We use tabBarStyle to match our design system — white background, soft shadow,
 * taller height to give icons breathing room, and our brand blue for the active tab.
 *
 * ICONS:
 * We use @expo/vector-icons which bundles Ionicons, MaterialIcons, etc.
 * Ionicons has clean outline + filled variants that match our design.
 */

import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../../core/theme';

// Helper to avoid repeating the type
type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface TabIconProps {
  name: IoniconsName;         // Outline icon (inactive state)
  filledName: IoniconsName;   // Filled icon (active state)
  color: string;              // Provided by the Tabs navigator (active/inactive colour)
  focused: boolean;           // Whether this tab is currently selected
}

// Renders the right icon variant depending on focus state
function TabIcon({ name, filledName, color, focused }: TabIconProps) {
  return (
    <Ionicons
      name={focused ? filledName : name}
      size={24}
      color={color}
    />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // Active tab: our brand blue. Inactive: muted ink3.
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.ink3,

        // Match the design system bottom nav from the Figma screenshots
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 64,   // iOS needs extra height for home indicator
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          // Soft shadow on the tab bar (matches our design system shadow tokens)
          shadowColor: shadows.card.shadowColor,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0,
          marginTop: 2,
        },
      }}
    >
      {/* Home — the pinboard / dashboard */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="home-outline" filledName="home" color={color} focused={focused} />
          ),
        }}
      />

      {/* Events */}
      <Tabs.Screen
        name="events"
        options={{
          title: 'Events',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="calendar-outline" filledName="calendar" color={color} focused={focused} />
          ),
        }}
      />

      {/* Chat */}
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="chatbubble-outline"
              filledName="chatbubble"
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Community */}
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="shield-outline"
              filledName="shield"
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      {/* Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="person-outline" filledName="person" color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
