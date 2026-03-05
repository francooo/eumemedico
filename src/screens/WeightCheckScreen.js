import React, { useState, useEffect } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet,
    SafeAreaView, Alert, TextInput, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser, getLocalWeightLogs, saveLocalWeightLog } from '../services/localStorage';

export default function WeightCheckScreen({ navigation, route }) {
    const [user, setUser] = useState(null);
    const [weightKg, setWeightKg] = useState(14.0);
    const [lastWeight, setLastWeight] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        if (currentUser) {
            const weights = await getLocalWeightLogs(currentUser.userId);
            if (weights.length > 0) {
                setLastWeight(weights[0]);
                setWeightKg(parseFloat(weights[0].weightKg));
            }
        }
    };

    const handleCalculate = async () => {
        if (!weightKg || weightKg <= 0) {
            Alert.alert('Peso inválido', 'Por favor, informe um peso válido.');
            return;
        }
        setSaving(true);
        try {
            await saveLocalWeightLog({
                userId: user?.userId,
                weightKg: parseFloat(weightKg.toFixed(1)),
            });
            navigation.goBack();
        } catch (err) {
            Alert.alert('Erro', 'Não foi possível salvar o peso.');
        } finally {
            setSaving(false);
        }
    };

    const adjustWeight = (delta) => {
        setWeightKg(prev => Math.max(0.5, parseFloat((prev + delta).toFixed(1))));
    };

    const lastWeightDate = lastWeight
        ? new Date(lastWeight.loggedAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
        : null;

    return (
        <SafeAreaView style={styles.container}>
            {/* Blurred Background */}
            <View style={styles.backgroundDecor}>
                <View style={styles.bgCard1} />
                <View style={styles.bgCard2} />
                <View style={styles.bgCard3} />
            </View>

            {/* Backdrop blur overlay */}
            <View style={styles.overlay} />

            {/* Decorative glow */}
            <View style={styles.glowOrb} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.modalWrapper}
            >
                <View style={styles.modal}>
                    {/* Close Button */}
                    <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="close" size={22} color={COLORS.textMuted} />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Vamos ser precisos</Text>
                        <Text style={styles.modalSubtitle}>
                            Qual é o peso atual de {user?.name?.split(' ')[0] || 'você'}?
                        </Text>
                    </View>

                    {/* Weight Stepper */}
                    <View style={styles.weightSection}>
                        <View style={styles.weightControls}>
                            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustWeight(-0.1)}>
                                <Ionicons name="remove" size={22} color={COLORS.textMuted} />
                            </TouchableOpacity>

                            <View style={styles.weightInputWrapper}>
                                <TextInput
                                    style={styles.weightInput}
                                    value={String(weightKg)}
                                    onChangeText={(v) => {
                                        const num = parseFloat(v);
                                        if (!isNaN(num)) setWeightKg(num);
                                    }}
                                    keyboardType="numeric"
                                    selectTextOnFocus
                                />
                                <Text style={styles.kgUnit}>kg</Text>
                            </View>

                            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustWeight(0.1)}>
                                <Ionicons name="add" size={22} color={COLORS.textMuted} />
                            </TouchableOpacity>
                        </View>

                        {/* Last weight info */}
                        {lastWeight && (
                            <View style={styles.lastWeightBadge}>
                                <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                                <Text style={styles.lastWeightText}>
                                    Último registro: {lastWeight.weightKg}kg ({lastWeightDate})
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Disclaimer */}
                    <View style={styles.disclaimer}>
                        <Ionicons name="information-circle" size={18} color="#F87171" />
                        <Text style={styles.disclaimerText}>
                            Segurança em primeiro lugar: a dosagem será calculada com base neste valor. Certifique-se de que está atual.
                        </Text>
                    </View>

                    {/* Action Button */}
                    <TouchableOpacity
                        style={[styles.calculateBtn, saving && { opacity: 0.7 }]}
                        onPress={handleCalculate}
                        disabled={saving}
                        activeOpacity={0.9}
                    >
                        <Text style={styles.calculateBtnText}>
                            {saving ? 'Salvando...' : 'Calcular Dose Segura'}
                        </Text>
                        <Ionicons name="arrow-forward" size={20} color={COLORS.primaryContent} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.backgroundLight },
    backgroundDecor: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        padding: 24,
        gap: 16,
        opacity: 0.3,
    },
    bgCard1: { height: 80, backgroundColor: 'white', borderRadius: 16 },
    bgCard2: { height: 80, backgroundColor: 'white', borderRadius: 16 },
    bgCard3: { height: 80, backgroundColor: 'white', borderRadius: 16 },
    overlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(246,248,247,0.75)',
    },
    glowOrb: {
        position: 'absolute',
        top: '30%', left: '25%',
        width: 200, height: 200,
        borderRadius: 100,
        backgroundColor: `${COLORS.primary}20`,
    },
    modalWrapper: {
        flex: 1, alignItems: 'center', justifyContent: 'center',
        padding: 20,
    },
    modal: {
        backgroundColor: 'white',
        borderRadius: RADIUS.xl,
        padding: 28,
        width: '100%',
        alignItems: 'center',
        gap: 20,
        ...SHADOWS.soft,
        position: 'relative',
    },
    closeBtn: {
        position: 'absolute', top: 16, right: 16,
        padding: 8, borderRadius: RADIUS.full,
    },
    modalHeader: { alignItems: 'center', gap: 6 },
    modalTitle: { fontSize: 28, fontWeight: '700', color: COLORS.textMain, letterSpacing: -0.5 },
    modalSubtitle: { fontSize: 17, fontWeight: '500', color: COLORS.textMuted, textAlign: 'center' },
    weightSection: { width: '100%', alignItems: 'center', gap: 12 },
    weightControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        width: '100%',
    },
    stepBtn: {
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: COLORS.backgroundLight,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    weightInputWrapper: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 6,
    },
    weightInput: {
        fontSize: 64, fontWeight: '700',
        color: COLORS.textMain, width: 140,
        textAlign: 'center', padding: 0,
    },
    kgUnit: { fontSize: 22, fontWeight: '700', color: COLORS.textMuted, marginBottom: 2 },
    lastWeightBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: `${COLORS.primary}12`,
        paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: RADIUS.full,
    },
    lastWeightText: { fontSize: 13, fontWeight: '500', color: COLORS.textMuted },
    disclaimer: {
        flexDirection: 'row', gap: 10, alignItems: 'flex-start',
        backgroundColor: '#FEF2F2',
        borderRadius: RADIUS.md,
        padding: 14,
        width: '100%',
        borderWidth: 1, borderColor: '#FEE2E2',
    },
    disclaimerText: { flex: 1, fontSize: 13, color: '#991B1B', lineHeight: 18 },
    calculateBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.full,
        height: 56, width: '100%',
        ...SHADOWS.soft,
    },
    calculateBtnText: { fontSize: 17, fontWeight: '700', color: COLORS.primaryContent },
});
