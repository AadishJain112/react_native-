// PomodoroStack.js — stack for the Timer tab

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import PomodoroScreen from '../../screens/PomodoroScreen';
import AppHeader      from '../../components/AppHeader';

const Stack = createStackNavigator();

const PomodoroStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="PomodoroTimer"
      component={PomodoroScreen}
      options={{ header: () => <AppHeader title="Pomodoro Timer" /> }}
    />
  </Stack.Navigator>
);

export default PomodoroStack;
