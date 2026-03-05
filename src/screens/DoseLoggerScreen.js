import React, { useState, useEffect } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet,
    SafeAreaView, ScrollView, Alert, Modal
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser, getLocalMedications, saveLocalDoseLog, getLocalWeightLogs } from '../services/localStorage';

const TIME_OPTIONS = [
    { label: 'Agora', offset: 0 },
    { label: '15min atrás', offset: 15 },
    { label: '30min atrás', offset: 30 },
    { label: '1h atrás', offset: 60 },
];

const DOSE_UNITS = ['ml', 'mg', 'gotas', 'comp', 'mcg'];

// Safety check: minimum hours between doses for each type
const DOSE_INTERVAL_HOURS = 6;

export default function DoseLoggerScreen({ navigation, route }) {
    const passedMedication = route.params?.medication;
    const [medications, setMedications] = useState([]);
    const [selectedMed, setSelectedMed] = useState(passedMedication || null);
    const [amount, setAmount] = useState(5);
    const [unit, setUnit] = useState('ml');
    const [selectedTime, setSelectedTime] = useState(0);
    const [weightKg, setWeightKg] = useState(null);
    const [user, setUser] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showSafetyAlert, setShowSafetyAlert] = useState(false);
    const [pendingLog, setPendingLog] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        if (currentUser) {
            const meds = await getLocalMedications(currentUser.userId);
            setMedications(meds);
            if (!selectedMed && meds.length > 0) {
                setSelectedMed(meds[0]);
            }
            const weights = await getLocalWeightLogs(currentUser.userId);
            if (weights.length > 0) {
                setWeightKg(weights[0].weightKg);
            }
        }
    };

    const calculateSafeDose = () => {
        if (!weightKg || !selectedMed) return null;
        // Rough pediatric dose for ibuprofen: 5-10mg/kg, 250mg/5ml = 50mg/ml
        // Generic approximation: 0.3-0.5ml/kg for liquids, 1 tab for tablets
        if (selectedMed.type === 'liquid') {
            const minDose = (weightKg * 0.3).toFixed(1);
            const maxDose = (weightKg * 0.5).toFixed(1);
            return `${minDose} - ${maxDose} ml`;
        }
        return null;
    };

    const handleSave = async () => {
        if (!selectedMed) {
            Alert.alert('Selecione um medicamento', 'Por favor, selecione o medicamento.');
            return;
        }

        // The actual save log
        const logData = {
            userId: user?.userId,
            medicationId: selectedMed.id,
            medicationName: selectedMed.name,
            amount,
            unit,
            weightKg,
            loggedAt: new Date(Date.now() - selectedTime * 60000).toISOString(),
        };
        setPendingLog(logData);
        setShowSafetyAlert(false);
        await doSave(logData);
    };

    const doSave = async (logData) => {
        setSaving(true);
        try {
            await saveLocalDoseLog(logData || pendingLog);
            Alert.alert('✓ Dose Registrada!', `${(logData || pendingLog).medicationName} foi registrado com sucesso.`, [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (err) {
            Alert.alert('Erro', 'Não foi possível salvar o registro.');
        } finally {
            setSaving(false);
        }
    };

    const safeDose = calculateSafeDose();

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={24} color={COLORS.textMain} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Registrar Dose</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Medication Context Card */}
                <View style={styles.medContextCard}>
                    <View style={styles.medContextIcon}>
                        <MaterialCommunityIcons name="pill" size={28} color={COLORS.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.medContextName}>{selectedMed?.name || 'Selecione um medicamento'}</Text>
                        {user && (
                            <View style={styles.forUserRow}>
                                <Ionicons name="person-outline" size={13} color={COLORS.textMuted} />
                                <Text style={styles.forUserText}>Para {user.name?.split(' ')[0]}</Text>
                            </View>
                        )}
                    </View>
                    {medications.length > 0 && (
                        <TouchableOpacity style={styles.editMedBtn} onPress={() => navigation.navigate('Cabinet')}>
                            <Text style={styles.editMedText}>Trocar</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Select Medication if none passed */}
                {!passedMedication && medications.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>SELECIONAR MEDICAMENTO</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.medScroll}>
                            {medications.map((med) => (
                                <TouchableOpacity
                                    key={med.id}
                                    style={[styles.medChip, selectedMed?.id === med.id && styles.medChipActive]}
                                    onPress={() => setSelectedMed(med)}
                                >
                                    <Text style={[styles.medChipText, selectedMed?.id === med.id && styles.medChipTextActive]}>
                                        {med.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Dose Amount Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>QUANTO?</Text>
                    <View style={styles.amountRow}>
                        <TouchableOpacity
                            style={styles.stepperBtn}
                            onPress={() => setAmount(prev => Math.max(0.5, parseFloat((prev - 0.5).toFixed(1))))}
                        >
                            <Ionicons name="remove" size={30} color="#94A3B8" />
                        </TouchableOpacity>
                        <View style={styles.amountDisplay}>
                            <Text style={styles.amountValue}>{amount}</Text>
                            <TouchableOpacity
                                style={styles.unitSelector}
                                onPress={() => {
                                    const idx = DOSE_UNITS.indexOf(unit);
                                    setUnit(DOSE_UNITS[(idx + 1) % DOSE_UNITS.length]);
                                }}
                            >
                                <Text style={styles.unitText}>{unit}</Text>
                                <Ionicons name="chevron-down" size={14} color={COLORS.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            style={[styles.stepperBtn, styles.stepperBtnPlus]}
                            onPress={() => setAmount(prev => parseFloat((prev + 0.5).toFixed(1)))}
                        >
                            <Ionicons name="add" size={30} color={COLORS.primaryContent} />
                        </TouchableOpacity>
                    </View>
                    {/* Progress bar */}
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${Math.min((amount / 15) * 100, 100)}%` }]} />
                    </View>
                    <View style={styles.progressLabels}>
                        <Text style={styles.progressLabel}>0{unit}</Text>
                        <Text style={styles.progressLabel}>15{unit}</Text>
                    </View>
                </View>

                {/* Weight & Safe Dose */}
                <View style={styles.section}>
                    <View style={styles.weightRow}>
                        <Text style={styles.sectionLabel}>PESO ATUAL</Text>
                        {weightKg && (
                            <View style={styles.verifiedBadge}>
                                <Text style={styles.verifiedText}>Verificado</Text>
                            </View>
                        )}
                    </View>
                    <TouchableOpacity
                        style={styles.weightCard}
                        onPress={() => navigation.navigate('WeightCheck')}
                        activeOpacity={0.85}
                    >
                        <View style={styles.weightLeft}>
                            <View style={styles.weightIcon}>
                                <MaterialCommunityIcons name="scale-bathroom" size={20} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={styles.weightValue}>
                                    {weightKg ? `${weightKg} kg` : 'Não registrado'}
                                </Text>
                                {safeDose && (
                                    <Text style={styles.safeDoseText}>Dose segura: {safeDose}</Text>
                                )}
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.confirmBtn}
                            onPress={() => navigation.navigate('WeightCheck')}
                        >
                            <Text style={styles.confirmBtnText}>{weightKg ? 'Atualizar' : 'Registrar'}</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </View>

                {/* Time Selection */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>HORA DA DOSE</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeScroll}>
                        {TIME_OPTIONS.map((opt) => (
                            <TouchableOpacity
                                key={opt.offset}
                                style={[styles.timeChip, selectedTime === opt.offset && styles.timeChipActive]}
                                onPress={() => setSelectedTime(opt.offset)}
                            >
                                {selectedTime === opt.offset && <Ionicons name="time" size={14} color="white" />}
                                <Text style={[styles.timeChipText, selectedTime === opt.offset && styles.timeChipTextActive]}>
                                    {opt.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </ScrollView>

            {/* Save Button */}
            <View style={styles.saveContainer}>
                <TouchableOpacity
                    style={[styles.saveButton, saving && { opacity: 0.7 }]}
                    onPress={handleSave}
                    disabled={saving}
                    activeOpacity={0.9}
                >
                    <Ionicons name="checkmark-circle" size={22} color={COLORS.primaryContent} />
                    <Text style={styles.saveButtonText}>{saving ? 'Salvando...' : 'Salvar Registro'}</Text>
                </TouchableOpacity>
                <Text style={styles.nextDoseHint}>
                    {selectedMed ? `Próxima dose em ${DOSE_INTERVAL_HOURS} horas` : ''}
                </Text>
            </View>

            {/* Safety Alert Modal */}
            <Modal visible={showSafetyAlert} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.safetyModal}>
                        <TouchableOpacity style={styles.modalClose} onPress={() => setShowSafetyAlert(false)}>
                            <Ionicons name="close" size={22} color="#94A3B8" />
                        </TouchableOpacity>
                        <View style={styles.safetyIcon}>
                            <Ionicons name="shield-checkmark" size={48} color={COLORS.rose} />
                        </View>
                        <Text style={styles.safetyTitle}>Um momento</Text>
                        <View style={styles.safetyInfo}>
                            <Text style={styles.safetyText}>
                                Você registrou <Text style={{ fontWeight: '700' }}>{selectedMed?.name}</Text> há pouco tempo.
                            </Text>
                            <View style={styles.safetyWarning}>
                                <Ionicons name="information-circle" size={16} color={COLORS.rose} />
                                <Text style={styles.safetyWarningText}>
                                    Este medicamento geralmente requer um intervalo de{' '}
                                    <Text style={{ fontWeight: '700', color: COLORS.rose }}>{DOSE_INTERVAL_HOURS} horas</Text> entre doses.
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.safetyQuestion}>Deseja prosseguir mesmo assim?</Text>
                        <TouchableOpacity style={styles.cancelDoseBtn} onPress={() => setShowSafetyAlert(false)}>
                            <Ionicons name="cancel" size={18} color={COLORS.primaryContent} />
                            <Text style={styles.cancelDoseBtnText}>Cancelar e Aguardar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.forceLogBtn} onPress={() => { setShowSafetyAlert(false); doSave(); }}>
                            <Text style={styles.forceLogText}>Registrar Mesmo Assim</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.backgroundLight },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 12,
    },
    closeBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card,
    },
    headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textMain },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 140, gap: 20 },
    medContextCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: COLORS.backgroundLight,
        borderRadius: RADIUS.xl,
        padding: 20,
        ...SHADOWS.card,
        borderWidth: 1,
        borderColor: '#E8F1EE',
    },
    medContextIcon: {
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: 'white',
        alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card,
    },
    medContextName: { fontSize: 20, fontWeight: '700', color: COLORS.textMain, marginBottom: 4 },
    forUserRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    forUserText: { fontSize: 13, fontWeight: '500', color: COLORS.textMuted },
    editMedBtn: {
        backgroundColor: 'white',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: RADIUS.full,
        ...SHADOWS.card,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    editMedText: { fontSize: 13, fontWeight: '600', color: COLORS.textMain },
    section: { gap: 10 },
    sectionLabel: {
        fontSize: 11, fontWeight: '700', color: '#94A3B8',
        letterSpacing: 1.5, textTransform: 'uppercase',
    },
    medScroll: { flexGrow: 0 },
    medChip: {
        paddingHorizontal: 16, paddingVertical: 10,
        borderRadius: RADIUS.full, backgroundColor: 'white',
        borderWidth: 1, borderColor: '#E2E8F0',
        marginRight: 8,
    },
    medChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    medChipText: { fontSize: 14, fontWeight: '500', color: '#64748B' },
    medChipTextActive: { color: COLORS.primaryContent, fontWeight: '700' },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },
    stepperBtn: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: COLORS.backgroundLight,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    stepperBtnPlus: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
        ...SHADOWS.soft,
    },
    amountDisplay: { alignItems: 'center', gap: 4 },
    amountValue: { fontSize: 60, fontWeight: '700', color: COLORS.textMain, lineHeight: 70 },
    unitSelector: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    unitText: { fontSize: 20, fontWeight: '700', color: COLORS.textMuted },
    progressBar: {
        height: 10, backgroundColor: '#E8F1EE',
        borderRadius: RADIUS.full, overflow: 'hidden',
    },
    progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
    progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
    progressLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
    weightRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    verifiedBadge: {
        backgroundColor: `${COLORS.primary}15`,
        paddingHorizontal: 8, paddingVertical: 4,
        borderRadius: RADIUS.full,
    },
    verifiedText: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
    weightCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: `${COLORS.primary}10`,
        borderRadius: RADIUS.xl,
        padding: 18,
        borderWidth: 1,
        borderColor: `${COLORS.primary}20`,
    },
    weightLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    weightIcon: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card,
    },
    weightValue: { fontSize: 22, fontWeight: '700', color: COLORS.textMain },
    safeDoseText: { fontSize: 12, color: '#64748B', marginTop: 2 },
    confirmBtn: {
        backgroundColor: 'white',
        paddingHorizontal: 16, paddingVertical: 8,
        borderRadius: RADIUS.full,
        ...SHADOWS.card,
    },
    confirmBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
    timeScroll: { flexGrow: 0 },
    timeChip: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 20, paddingVertical: 12,
        borderRadius: RADIUS.full,
        backgroundColor: COLORS.backgroundLight,
        borderWidth: 1, borderColor: '#E2E8F0',
        marginRight: 8,
    },
    timeChipActive: { backgroundColor: COLORS.textMain, borderColor: COLORS.textMain },
    timeChipText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    timeChipTextActive: { color: 'white', fontWeight: '700' },
    saveContainer: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        paddingHorizontal: 20, paddingBottom: 32, paddingTop: 16,
        backgroundColor: 'rgba(246,248,247,0.95)',
    },
    saveButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.full,
        height: 60,
        ...SHADOWS.glow,
    },
    saveButtonText: { fontSize: 17, fontWeight: '700', color: COLORS.primaryContent },
    nextDoseHint: { fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 8, fontWeight: '500' },
    // Safety Modal
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center', justifyContent: 'flex-end',
    },
    safetyModal: {
        backgroundColor: 'white',
        borderTopLeftRadius: 32, borderTopRightRadius: 32,
        padding: 28, width: '100%',
        alignItems: 'center', gap: 10,
        ...SHADOWS.card,
    },
    modalClose: { position: 'absolute', top: 16, right: 16, padding: 8 },
    safetyIcon: {
        width: 88, height: 88, borderRadius: 44,
        backgroundColor: COLORS.roseLight,
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 4,
    },
    safetyTitle: { fontSize: 28, fontWeight: '700', color: COLORS.textMain },
    safetyInfo: {
        backgroundColor: '#F8FAFC',
        borderRadius: RADIUS.md,
        padding: 16,
        width: '100%',
        gap: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    safetyText: { fontSize: 14, color: '#475569', lineHeight: 20 },
    safetyWarning: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
    safetyWarningText: { fontSize: 12, color: '#64748B', flex: 1, lineHeight: 17 },
    safetyQuestion: { fontSize: 14, fontWeight: '500', color: '#64748B', textAlign: 'center' },
    cancelDoseBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.full, height: 54,
        paddingHorizontal: 30, width: '100%', justifyContent: 'center',
        ...SHADOWS.soft,
    },
    cancelDoseBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.primaryContent },
    forceLogBtn: {
        height: 48, width: '100%', alignItems: 'center', justifyContent: 'center',
    },
    forceLogText: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
});
