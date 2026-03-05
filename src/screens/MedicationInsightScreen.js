import React from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet,
    SafeAreaView
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

export default function MedicationInsightScreen({ navigation, route }) {
    const { medication } = route.params || {};

    if (!medication) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorState}>
                    <Text style={styles.errorText}>Medicamento não encontrado</Text>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backLink}>Voltar</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Calculate mock safe dose based on medication type
    const getDoseRange = () => {
        if (medication.strength && medication.strengthUnit === 'mg/ml') {
            return `${(Number(medication.strength) * 0.3).toFixed(1)} - ${(Number(medication.strength) * 0.5).toFixed(1)} ml`;
        }
        if (medication.strengthUnit === 'ml') {
            return `${medication.strength} ml`;
        }
        return `${medication.strength || '--'}${medication.strengthUnit || 'mg'}`;
    };

    const warnings = medication.notes ? [
        { icon: 'restaurant', title: 'Tomar com alimentos', desc: 'Para evitar dor de estômago, prefira tomar após uma refeição.' },
        { icon: 'bed', title: 'Pode causar sonolência', desc: 'Monitore o nível de atividade após a dose.' },
    ] : [
        { icon: 'restaurant', title: 'Verificar instruções', desc: 'Siga as orientações indicadas pelo médico para este medicamento.' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Drag Handle (modal feel) */}
            <View style={styles.dragHandle}>
                <View style={styles.dragBar} />
            </View>

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <View style={styles.aiBadge}>
                        <Ionicons name="sparkles" size={14} color="#5A5A75" />
                        <Text style={styles.aiBadgeText}>Resumo IA</Text>
                    </View>
                    <Text style={styles.medName}>{medication.name}</Text>
                    <Text style={styles.medDescription}>
                        {medication.type === 'liquid' ? 'Oral Suspension' : 'Comprimido'} • {medication.strength || '--'}{medication.strengthUnit || 'mg'}
                    </Text>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={22} color="#94A3B8" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Safe Dose Card */}
                <View style={styles.safeDoseCard}>
                    <View style={styles.safeDoseDecorBlob1} />
                    <View style={styles.safeDoseDecorBlob2} />
                    <View style={styles.safeDoseContent}>
                        <View style={styles.calculationLabel}>
                            <Ionicons name="calculator" size={16} color={COLORS.primaryDark} />
                            <Text style={styles.calculationLabelText}>Dose Segura Calculada</Text>
                        </View>
                        <View style={styles.doseDisplay}>
                            <View style={styles.doseValueBox}>
                                <Text style={styles.doseValue}>{getDoseRange()}</Text>
                            </View>
                        </View>
                        <View style={styles.doseSchedule}>
                            <View style={styles.scheduleItem}>
                                <View style={styles.scheduleIcon}>
                                    <Ionicons name="time-outline" size={20} color={COLORS.primaryContent} />
                                </View>
                                <View>
                                    <Text style={styles.scheduleLabel}>FREQUÊNCIA</Text>
                                    <Text style={styles.scheduleValue}>A cada 8 horas</Text>
                                </View>
                            </View>
                            <View style={styles.scheduleDivider} />
                            <View style={styles.scheduleItem}>
                                <View style={styles.scheduleIcon}>
                                    <Ionicons name="calendar" size={20} color={COLORS.primaryContent} />
                                </View>
                                <View>
                                    <Text style={styles.scheduleLabel}>DURAÇÃO</Text>
                                    <Text style={styles.scheduleValue}>5 Dias</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Watch Out Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="warning" size={20} color="#C04D4D" />
                        <Text style={styles.sectionTitle}>Atenção</Text>
                    </View>
                    <View style={styles.warningCard}>
                        {warnings.map((w, i) => (
                            <View key={i} style={[styles.warningItem, i < warnings.length - 1 && styles.warningItemSeparator]}>
                                <View style={styles.warningIcon}>
                                    <Ionicons name={w.icon} size={14} color="#C04D4D" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.warningTitle}>{w.title}</Text>
                                    <Text style={styles.warningDesc}>{w.desc}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Notes if present */}
                {medication.notes ? (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="document-text-outline" size={18} color={COLORS.textMuted} />
                            <Text style={styles.sectionTitle}>Observações</Text>
                        </View>
                        <View style={styles.notesCard}>
                            <Text style={styles.notesText}>{medication.notes}</Text>
                        </View>
                    </View>
                ) : null}

                {/* Leaflet Link */}
                <TouchableOpacity style={styles.leafletBtn}>
                    <Ionicons name="document-outline" size={18} color="#94A3B8" />
                    <Text style={styles.leafletText}>Ver bula completa (PDF)</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Bottom Action */}
            <View style={styles.bottomAction}>
                <TouchableOpacity
                    style={styles.gotItButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.9}
                >
                    <Ionicons name="checkmark-circle" size={22} color="white" />
                    <Text style={styles.gotItText}>Entendido, Obrigado</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.backgroundLight },
    errorState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
    errorText: { fontSize: 18, color: COLORS.textMuted },
    backLink: { fontSize: 16, color: COLORS.primary, fontWeight: '700' },
    dragHandle: { alignItems: 'center', paddingTop: 12, paddingBottom: 6 },
    dragBar: {
        width: 48, height: 5, borderRadius: RADIUS.full,
        backgroundColor: '#D1D5DB',
    },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
        paddingHorizontal: 24, paddingBottom: 16, paddingTop: 8,
    },
    aiBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: '#E8E8F5',
        paddingHorizontal: 10, paddingVertical: 5,
        borderRadius: RADIUS.full, marginBottom: 8, alignSelf: 'flex-start',
    },
    aiBadgeText: { fontSize: 11, fontWeight: '700', color: '#5A5A75', letterSpacing: 0.5, textTransform: 'uppercase' },
    medName: { fontSize: 30, fontWeight: '700', color: '#0F172A', letterSpacing: -0.5 },
    medDescription: { fontSize: 14, color: '#64748B', marginTop: 4 },
    closeBtn: { padding: 10, borderRadius: RADIUS.full, marginTop: 4 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 120, gap: 20 },
    safeDoseCard: {
        borderRadius: 32, backgroundColor: COLORS.primary,
        overflow: 'hidden', padding: 24,
        position: 'relative', ...SHADOWS.glow,
    },
    safeDoseDecorBlob1: {
        position: 'absolute', top: -20, right: -20,
        width: 100, height: 100, borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    safeDoseDecorBlob2: {
        position: 'absolute', bottom: -20, left: -20,
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    safeDoseContent: { gap: 16 },
    calculationLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    calculationLabelText: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark, letterSpacing: 1.2, textTransform: 'uppercase' },
    doseDisplay: { alignItems: 'flex-start' },
    doseValueBox: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 20, paddingVertical: 10,
        borderRadius: RADIUS.lg,
        flexDirection: 'row', alignItems: 'center',
    },
    doseValue: { fontSize: 42, fontWeight: '700', color: '#0F172A', letterSpacing: -0.5 },
    doseSchedule: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: RADIUS.lg, padding: 14,
        gap: 16,
    },
    scheduleItem: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
    scheduleIcon: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.28)',
        alignItems: 'center', justifyContent: 'center',
    },
    scheduleLabel: { fontSize: 9, fontWeight: '700', color: COLORS.primaryDark, letterSpacing: 1, textTransform: 'uppercase' },
    scheduleValue: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 },
    scheduleDivider: { width: 1, height: 32, backgroundColor: 'rgba(0,0,0,0.1)' },
    section: { gap: 10 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
    warningCard: {
        backgroundColor: '#FFF0F0',
        borderRadius: 28, padding: 20,
        borderWidth: 1, borderColor: '#FEE2E2',
        gap: 16,
    },
    warningItem: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    warningItemSeparator: { paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#FFE4E4' },
    warningIcon: {
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        marginTop: 2, ...SHADOWS.card,
    },
    warningTitle: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
    warningDesc: { fontSize: 13, color: '#64748B', lineHeight: 18, marginTop: 3 },
    notesCard: {
        backgroundColor: 'white',
        borderRadius: RADIUS.lg, padding: 16,
        ...SHADOWS.card,
    },
    notesText: { fontSize: 14, color: '#475569', lineHeight: 20 },
    leafletBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        alignSelf: 'center',
        paddingHorizontal: 16, paddingVertical: 8,
        borderRadius: RADIUS.md,
    },
    leafletText: { fontSize: 13, fontWeight: '500', color: '#94A3B8' },
    bottomAction: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: 20, paddingBottom: 32,
        backgroundColor: 'rgba(246,248,247,0.97)',
    },
    gotItButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: '#0F172A',
        borderRadius: RADIUS.full, height: 58,
        ...SHADOWS.card,
    },
    gotItText: { fontSize: 17, fontWeight: '700', color: 'white' },
});
