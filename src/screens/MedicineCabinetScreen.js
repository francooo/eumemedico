import React, { useState, useCallback, useEffect } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet,
    SafeAreaView, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser, getLocalMedications, deleteLocalMedication } from '../services/localStorage';

const TYPE_ICONS = {
    liquid: 'water',
    tablet: 'pill',
    other: 'medical',
};

const TYPE_LABELS = {
    liquid: 'Líquido',
    tablet: 'Comprimido',
    other: 'Outro',
};

const TYPE_COLORS = {
    liquid: '#3B82F6',
    tablet: COLORS.primary,
    other: COLORS.lavender,
};

const TYPE_BG = {
    liquid: '#EFF6FF',
    tablet: `${COLORS.primary}15`,
    other: `${COLORS.lavender}25`,
};

export default function MedicineCabinetScreen({ navigation }) {
    const [medications, setMedications] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('all');

    const loadMedications = useCallback(async () => {
        setLoading(true);
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        if (currentUser) {
            const meds = await getLocalMedications(currentUser.userId);
            setMedications(meds);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        loadMedications();
        const unsubscribe = navigation.addListener('focus', loadMedications);
        return unsubscribe;
    }, [navigation, loadMedications]);

    const handleDelete = (med) => {
        Alert.alert(
            'Remover Medicamento',
            `Deseja remover "${med.name}" do armário?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Remover',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteLocalMedication(med.id);
                        setMedications(prev => prev.filter(m => m.id !== med.id));
                    },
                },
            ]
        );
    };

    const filtered = filterType === 'all' ? medications : medications.filter(m => m.type === filterType);

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={COLORS.textMain} />
                </TouchableOpacity>
                <Text style={styles.title}>Armário de Medicamentos</Text>
                <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => navigation.navigate('AddMedication')}
                >
                    <Text style={styles.addBtnText}>+ Adicionar</Text>
                </TouchableOpacity>
            </View>

            {/* Context Banner */}
            <View style={styles.contextBanner}>
                <Ionicons name="person-outline" size={16} color={COLORS.primary} />
                <Text style={styles.contextText}>
                    Medicamentos de <Text style={styles.contextBold}>{user?.name?.split(' ')[0] || 'Usuário'}</Text>
                </Text>
            </View>

            {/* Filter Tabs */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterScroll}
                contentContainerStyle={styles.filterContent}
            >
                {[['all', 'Todos'], ['tablet', 'Comprimido'], ['liquid', 'Líquido'], ['other', 'Outro']].map(([type, label]) => (
                    <TouchableOpacity
                        key={type}
                        style={[styles.filterTab, filterType === type && styles.filterTabActive]}
                        onPress={() => setFilterType(type)}
                    >
                        <Text style={[styles.filterTabText, filterType === type && styles.filterTabTextActive]}>
                            {label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Medications List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                >
                    {filtered.length === 0 ? (
                        <View style={styles.emptyState}>
                            <View style={styles.emptyIcon}>
                                <MaterialCommunityIcons name="medical-bag" size={48} color={`${COLORS.primary}60`} />
                            </View>
                            <Text style={styles.emptyTitle}>Armário vazio</Text>
                            <Text style={styles.emptySubtext}>Adicione seus medicamentos para começar</Text>
                            <TouchableOpacity
                                style={styles.emptyButton}
                                onPress={() => navigation.navigate('AddMedication')}
                            >
                                <Ionicons name="add" size={18} color={COLORS.primaryContent} />
                                <Text style={styles.emptyButtonText}>Adicionar Medicamento</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        filtered.map((med) => (
                            <TouchableOpacity
                                key={med.id}
                                style={styles.medCard}
                                onPress={() => navigation.navigate('MedicationInsight', { medication: med })}
                                onLongPress={() => handleDelete(med)}
                                activeOpacity={0.85}
                            >
                                <View style={[styles.medIconWrap, { backgroundColor: TYPE_BG[med.type] || `${COLORS.primary}15` }]}>
                                    <MaterialCommunityIcons
                                        name={TYPE_ICONS[med.type] || 'pill'}
                                        size={26}
                                        color={TYPE_COLORS[med.type] || COLORS.primary}
                                    />
                                </View>
                                <View style={styles.medInfo}>
                                    <Text style={styles.medName}>{med.name}</Text>
                                    <View style={styles.medMeta}>
                                        <View style={styles.typeBadge}>
                                            <Text style={styles.typeBadgeText}>{TYPE_LABELS[med.type] || 'Outro'}</Text>
                                        </View>
                                        {med.strength ? (
                                            <Text style={styles.medStrength}>{med.strength}{med.strengthUnit}</Text>
                                        ) : null}
                                    </View>
                                    {med.notes ? (
                                        <Text style={styles.medNotes} numberOfLines={1}>{med.notes}</Text>
                                    ) : null}
                                </View>
                                <View style={styles.medActions}>
                                    <TouchableOpacity
                                        style={styles.logDoseBtn}
                                        onPress={() => navigation.navigate('DoseLogger', { medication: med })}
                                    >
                                        <Ionicons name="add-circle" size={28} color={COLORS.primary} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDelete(med)}>
                                        <Ionicons name="trash-outline" size={18} color={`${COLORS.rose}80`} />
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </ScrollView>
            )}

            {/* Bottom Nav */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
                    <Ionicons name="home-outline" size={24} color={COLORS.textMuted} />
                    <Text style={[styles.navLabel, { color: COLORS.textMuted }]}>Início</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="medical" size={24} color={COLORS.primary} />
                    <Text style={[styles.navLabel, { color: COLORS.primary }]}>Armário</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.navFab}
                    onPress={() => navigation.navigate('AddMedication')}
                >
                    <Ionicons name="add" size={32} color={COLORS.primaryContent} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DoseLogger', {})}>
                    <Ionicons name="calendar-outline" size={24} color={COLORS.textMuted} />
                    <Text style={[styles.navLabel, { color: COLORS.textMuted }]}>Registrar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('History')}>
                    <Ionicons name="time-outline" size={24} color={COLORS.textMuted} />
                    <Text style={[styles.navLabel, { color: COLORS.textMuted }]}>Histórico</Text>
                </TouchableOpacity>
            </View>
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
        paddingBottom: 8,
    },
    backBtn: {
        padding: 8,
        borderRadius: RADIUS.full,
        backgroundColor: 'white',
        ...SHADOWS.card,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textMain,
        flex: 1,
        textAlign: 'center',
    },
    addBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
        ...SHADOWS.soft,
    },
    addBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.primaryContent,
    },
    contextBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.mintSoft,
        marginHorizontal: 20,
        marginTop: 4,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        borderColor: `${COLORS.primary}20`,
    },
    contextText: { fontSize: 13, fontWeight: '500', color: COLORS.textMain },
    contextBold: { fontWeight: '700' },
    filterScroll: { maxHeight: 50, marginTop: 8 },
    filterContent: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
    filterTab: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    filterTabActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterTabText: { fontSize: 13, fontWeight: '500', color: '#64748B' },
    filterTabTextActive: { color: COLORS.primaryContent, fontWeight: '700' },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 100, gap: 12 },
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
        gap: 12,
    },
    emptyIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: `${COLORS.primary}10`,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textMain },
    emptySubtext: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: RADIUS.full,
        marginTop: 8,
        ...SHADOWS.soft,
    },
    emptyButtonText: { fontSize: 15, fontWeight: '700', color: COLORS.primaryContent },
    medCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: RADIUS.lg,
        padding: 16,
        gap: 14,
        ...SHADOWS.card,
    },
    medIconWrap: {
        width: 52,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    medInfo: { flex: 1, gap: 4 },
    medName: { fontSize: 16, fontWeight: '700', color: COLORS.textMain },
    medMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    typeBadge: {
        backgroundColor: `${COLORS.primary}15`,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: RADIUS.full,
    },
    typeBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.primaryDark },
    medStrength: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },
    medNotes: { fontSize: 12, color: '#94A3B8', fontStyle: 'italic' },
    medActions: { alignItems: 'center', gap: 8 },
    logDoseBtn: { padding: 2 },
    bottomNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#E8F1EE',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    navItem: { alignItems: 'center', gap: 4, flex: 1 },
    navLabel: { fontSize: 10, fontWeight: '600' },
    navFab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        ...SHADOWS.soft,
    },
});
