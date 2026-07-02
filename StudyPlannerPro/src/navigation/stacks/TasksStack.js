// TasksStack.js — stack for the Tasks tab

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TasksScreen from '../../screens/TasksScreen';
import AppHeader   from '../../components/AppHeader';

const Stack = createStackNavigator();

const TasksStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="TasksList"
      component={TasksScreen}
      options={{ header: () => <AppHeader title="Daily Tasks" /> }}
    />
  </Stack.Navigator>
);

export default TasksStack;
