import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

import WelcomeScreen from '../screens/WelcomeScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MedicineCabinetScreen from '../screens/MedicineCabinetScreen';
import AddMedicationScreen from '../screens/AddMedicationScreen';
import DoseLoggerScreen from '../screens/DoseLoggerScreen';
import HistoryScreen from '../screens/HistoryScreen';
import WeightCheckScreen from '../screens/WeightCheckScreen';
import MedicationInsightScreen from '../screens/MedicationInsightScreen';

import { COLORS, SHADOWS, RADIUS } from '../constants/theme';
import { getCurrentUser } from '../services/localStorage';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabBarIcon({ name, color, focused }) {
    return (
        <View style={[styles.tabIconWrapper, focused && styles.tabIconActive]}>
            <Ionicons name={name} size={22} color={color} />
        </View>
    );
}

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarShowLabel: true,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: '#94A3B8',
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarLabelStyle: styles.tabLabel,
                tabBarItemStyle: styles.tabItem,
            })}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    title: 'Início',
                    tabBarIcon: ({ color, focused }) => (
                        <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} focused={focused} />
                    ),
                }}
            />
            <Tab.Screen
                name="Cabinet"
                component={MedicineCabinetScreen}
                options={{
                    title: 'Armário',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={[styles.tabIconWrapper, focused && styles.tabIconActive]}>
                            <MaterialCommunityIcons name={focused ? 'medical-bag' : 'medical-bag'} size={22} color={color} />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="History"
                component={HistoryScreen}
                options={{
                    title: 'Histórico',
                    tabBarIcon: ({ color, focused }) => (
                        <TabBarIcon name={focused ? 'time' : 'time-outline'} color={color} focused={focused} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const user = await getCurrentUser();
            setIsLoggedIn(!!user);
        } catch {
            setIsLoggedIn(false);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingScreen}>
                <View style={styles.loadingLogo}>
                    <MaterialCommunityIcons name="pill" size={48} color={COLORS.primary} />
                </View>
                <Text style={styles.loadingText}>Eu Me Medico</Text>
                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 8 }} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
                {!isLoggedIn ? (
                    <Stack.Screen name="Welcome" component={WelcomeScreen} />
                ) : null}
                <Stack.Screen name="MainTabs" component={MainTabs} />
                <Stack.Screen
                    name="AddMedication"
                    component={AddMedicationScreen}
                    options={{ animation: 'slide_from_bottom' }}
                />
                <Stack.Screen
                    name="DoseLogger"
                    component={DoseLoggerScreen}
                    options={{ animation: 'slide_from_bottom' }}
                />
                <Stack.Screen
                    name="WeightCheck"
                    component={WeightCheckScreen}
                    options={{ animation: 'fade', presentation: 'transparentModal' }}
                />
                <Stack.Screen
                    name="MedicationInsight"
                    component={MedicationInsightScreen}
                    options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loadingScreen: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingLogo: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: `${COLORS.primary}15`,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textMain,
        letterSpacing: -0.3,
    },
    tabBar: {
        height: 72,
        paddingBottom: 12,
        paddingTop: 8,
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#E8F1EE',
        ...SHADOWS.card,
    },
    tabLabel: {
        fontSize: 10,
        fontWeight: '600',
        marginTop: 2,
    },
    tabItem: {
        paddingTop: 4,
    },
    tabIconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 4,
        borderRadius: 12,
    },
    tabIconActive: {
        backgroundColor: `${COLORS.primary}15`,
    },
});
