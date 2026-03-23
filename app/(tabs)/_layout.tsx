import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: { backgroundColor: colors.card },
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '홈',
          tabBarLabel: '홈',
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: '캘린더',
          tabBarLabel: '캘린더',
          tabBarIcon: ({ color }) => <TabIcon name="calendar" color={color} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: '운동 기록',
          tabBarLabel: '기록',
          tabBarIcon: ({ color }) => <TabIcon name="fitness" color={color} />,
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: '운동 라이브러리',
          tabBarLabel: '라이브러리',
          tabBarIcon: ({ color }) => <TabIcon name="library" color={color} />,
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: '운동 계획',
          tabBarLabel: '계획',
          tabBarIcon: ({ color }) => <TabIcon name="list" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabIcon({
  name,
}: {
  name: 'home' | 'calendar' | 'fitness' | 'library' | 'list';
  color: string;
}) {
  const icons: Record<string, string> = {
    home: '🏠',
    calendar: '📅',
    fitness: '💪',
    library: '📚',
    list: '📋',
  };
  return <Text style={{ fontSize: 20 }}>{icons[name]}</Text>;
}
