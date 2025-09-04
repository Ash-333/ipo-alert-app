import { useTheme } from '@/contexts/ThemeContext';
import { MaterialTopTabNavigationOptions, createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { withLayoutContext } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { Navigator } = createMaterialTopTabNavigator();

export const MaterialTopTabs = withLayoutContext<
  MaterialTopTabNavigationOptions,
  typeof Navigator
>(Navigator);

export default function StocksTabsLayout() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <MaterialTopTabs
        screenOptions={{
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarIndicatorStyle: {
            backgroundColor: theme.colors.primary,
          },
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          tabBarScrollEnabled: true,
        }}>
      <MaterialTopTabs.Screen
        name="all"
        options={{
          title: 'All Stocks',
        }}
      />
      <MaterialTopTabs.Screen
        name="gainers"
        options={{
          title: 'Top Gainers',
        }}
      />
      <MaterialTopTabs.Screen
        name="losers"
        options={{
          title: 'Top Losers',
        }}
      />
      <MaterialTopTabs.Screen
        name="watchlist"
        options={{
          title: 'Watchlist',
        }}
      />
    </MaterialTopTabs>
    </View>
  );
}
