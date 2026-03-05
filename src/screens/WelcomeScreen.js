import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    SafeAreaView, ScrollView, Image, KeyboardAvoidingView, Platform, Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { saveLocalProfile, setCurrentUser, setOnboarded } from '../services/localStorage';

export default function WelcomeScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [focused, setFocused] = useState(null);
    const [isSignUp, setIsSignUp] = useState(false);

    const handleLogin = async () => {
        if (!email.trim()) {
            Alert.alert('Atenção', 'Por favor, informe seu e-mail.');
            return;
        }
        // Create or retrieve local profile
        const profile = {
            name: name || email.split('@')[0],
            email: email.trim(),
            userId: email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_'),
        };
        await setCurrentUser(profile);
        await setOnboarded();
        navigation.replace('MainTabs');
    };

    const handleGoogleAuth = async () => {
        // Simulated Google Auth – creates a demo profile
        const profile = {
            name: 'Usuário Google',
            email: 'usuario@gmail.com',
            userId: 'google_user_demo',
            avatar: null,
        };
        await setCurrentUser(profile);
        await setOnboarded();
        navigation.replace('MainTabs');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Hero Illustration */}
                    <View style={styles.heroSection}>
                        <View style={styles.blob1} />
                        <View style={styles.blob2} />
                        <View style={styles.illustrationContainer}>
                            {/* Abstract pill/heart icon illustration */}
                            <View style={styles.illustrationCircle}>
                                <MaterialCommunityIcons name="pill" size={72} color={COLORS.primary} />
                            </View>
                            <View style={styles.illustrationDeco1} />
                            <View style={styles.illustrationDeco2} />
                        </View>
                    </View>

                    {/* Brand Identity */}
                    <View style={styles.brandSection}>
                        <View style={styles.iconBadge}>
                            <Ionicons name="leaf" size={28} color={COLORS.primary} />
                        </View>
                        <Text style={styles.appTitle}>Eu Me Medico</Text>
                        <Text style={styles.appSubtitle}>Controle de medicamentos, simplificado.</Text>
                    </View>

                    {/* Login Actions */}
                    <View style={styles.actionsSection}>
                        {/* Google Button */}
                        <TouchableOpacity style={styles.googleButton} onPress={handleGoogleAuth} activeOpacity={0.85}>
                            <View style={styles.googleIconWrapper}>
                                <Text style={styles.googleG}>G</Text>
                            </View>
                            <Text style={styles.googleButtonText}>Continuar com Google</Text>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>OU ENTRE COM EMAIL</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Name Input (sign-up only) */}
                        {isSignUp && (
                            <View style={[styles.inputWrapper, focused === 'name' && styles.inputFocused]}>
                                <Ionicons name="person-outline" size={22} color={focused === 'name' ? COLORS.primary : '#94A3B8'} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Seu nome"
                                    placeholderTextColor="#94A3B8"
                                    value={name}
                                    onChangeText={setName}
                                    onFocus={() => setFocused('name')}
                                    onBlur={() => setFocused(null)}
                                    autoCapitalize="words"
                                />
                            </View>
                        )}

                        {/* Email Input */}
                        <View style={[styles.inputWrapper, focused === 'email' && styles.inputFocused]}>
                            <Ionicons name="mail-outline" size={22} color={focused === 'email' ? COLORS.primary : '#94A3B8'} style={styles.inputIcon} />
                            <TextInput
                                style={styles.textInput}
                                placeholder="hello@email.com"
                                placeholderTextColor="#94A3B8"
                                value={email}
                                onChangeText={setEmail}
                                onFocus={() => setFocused('email')}
                                onBlur={() => setFocused(null)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Main Button */}
                        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.9}>
                            <Text style={styles.loginButtonText}>Entrar</Text>
                            <Ionicons name="arrow-forward" size={20} color={COLORS.primaryContent} />
                        </TouchableOpacity>

                        {/* Sign up / Login toggle */}
                        <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                            <Text style={styles.toggleText}>
                                {isSignUp ? 'Já tem conta? ' : 'Novo aqui? '}
                                <Text style={styles.toggleLink}>{isSignUp ? 'Entrar' : 'Criar uma conta'}</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
    },
    scrollContent: {
        flexGrow: 1,
    },
    heroSection: {
        height: 280,
        backgroundColor: '#e8f5f1',
        borderBottomLeftRadius: 48,
        borderBottomRightRadius: 48,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
    },
    blob1: {
        position: 'absolute',
        top: 20,
        right: 20,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: `${COLORS.primary}15`,
    },
    blob2: {
        position: 'absolute',
        top: 50,
        left: -30,
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: `${COLORS.lavender}25`,
    },
    illustrationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    illustrationCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.card,
    },
    illustrationDeco1: {
        position: 'absolute',
        top: -10,
        right: -20,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: COLORS.primary,
        opacity: 0.4,
    },
    illustrationDeco2: {
        position: 'absolute',
        bottom: 0,
        left: -15,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: COLORS.lavender,
        opacity: 0.5,
    },
    brandSection: {
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 12,
    },
    iconBadge: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        ...SHADOWS.card,
    },
    appTitle: {
        fontSize: 32,
        fontWeight: '700',
        color: COLORS.textMain,
        letterSpacing: -0.5,
        marginBottom: 6,
    },
    appSubtitle: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.textMuted,
        letterSpacing: 0.3,
    },
    actionsSection: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
        gap: 14,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: RADIUS.full,
        height: 56,
        ...SHADOWS.card,
    },
    googleIconWrapper: {
        position: 'absolute',
        left: 20,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#4285F4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleG: {
        color: 'white',
        fontWeight: '700',
        fontSize: 14,
    },
    googleButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#334155',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2E8F0',
    },
    dividerText: {
        marginHorizontal: 12,
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
        letterSpacing: 1.2,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.mintSoft,
        borderRadius: RADIUS.full,
        height: 56,
        paddingHorizontal: 20,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    inputFocused: {
        backgroundColor: 'white',
        borderColor: COLORS.primary,
    },
    inputIcon: {
        marginRight: 10,
    },
    textInput: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textMain,
    },
    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.full,
        height: 56,
        gap: 8,
        ...SHADOWS.soft,
    },
    loginButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.primaryContent,
    },
    toggleText: {
        textAlign: 'center',
        fontSize: 14,
        color: '#64748B',
        marginTop: 4,
    },
    toggleLink: {
        color: COLORS.primaryDark,
        fontWeight: '700',
    },
});
