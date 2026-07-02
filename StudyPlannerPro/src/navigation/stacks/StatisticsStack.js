// StatisticsStack.js — stack for the Stats tab

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import StatisticsScreen from '../../screens/StatisticsScreen';
import AppHeader        from '../../components/AppHeader';

const Stack = createStackNavigator();

const StatisticsStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="StatsDash"
      component={StatisticsScreen}
      options={{ header: () => <AppHeader title="Statistics" /> }}
    />
  </Stack.Navigator>
);

export default StatisticsStack;
