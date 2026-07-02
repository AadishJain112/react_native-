// HomeStack.js — stack for the Home tab
// Screens: Home → Profile (pushed when avatar tapped)

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen    from '../../screens/HomeScreen';
import ProfileScreen from '../../screens/ProfileScreen';
import AppHeader     from '../../components/AppHeader';

const Stack = createStackNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeDash" component={HomeScreen} />
    <Stack.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        headerShown: true,
        header: () => <AppHeader title="My Profile" showBack />,
      }}
    />
  </Stack.Navigator>
);

export default HomeStack;
