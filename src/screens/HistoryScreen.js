import React, { useState, useCallback, useEffect } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet,
    SafeAreaView, Share, RefreshControl
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser, getLocalDoseLogs } from '../services/localStorage';

function groupLogsByDate(logs) {
    const groups = {};
    logs.forEach(log => {
        const date = new Date(log.loggedAt);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        let label;
        if (date.toDateString() === today.toDateString()) {
            label = 'Hoje';
        } else if (date.toDateString() === yesterday.toDateString()) {
            label = 'Ontem';
        } else {
            label = date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
            label = label.charAt(0).toUpperCase() + label.slice(1);
        }

        if (!groups[label]) groups[label] = [];
        groups[label].push(log);
    });
    return groups;
}

function formatTime(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

const LOG_ICONS = {
    default: 'pill',
};

export default function HistoryScreen({ navigation }) {
    const [logs, setLogs] = useState([]);
    const [user, setUser] = useState(null);
    const [filterProfile, setFilterProfile] = useState('all');
    const [refreshing, setRefreshing] = useState(false);

    const loadLogs = useCallback(async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        if (currentUser) {
            const allLogs = await getLocalDoseLogs(currentUser.userId);
            setLogs(allLogs);
        }
    }, []);

    useEffect(() => {
        loadLogs();
        const unsubscribe = navigation.addListener('focus', loadLogs);
        return unsubscribe;
    }, [navigation, loadLogs]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadLogs();
        setRefreshing(false);
    }, [loadLogs]);

    const handleShare = async () => {
        const report = logs.slice(0, 20).map(l =>
            `${formatTime(l.loggedAt)} - ${l.medicationName || 'Medicamento'}: ${l.amount}${l.unit}`
        ).join('\n');
        try {
            await Share.share({
                title: 'Relatório de Medicamentos - Eu Me Medico',
                message: `📋 Relatório de Medicamentos\n\n${report}\n\n-- Enviado pelo app Eu Me Medico`,
            });
        } catch { }
    };

    const groupedLogs = groupLogsByDate(logs);
    const dateGroups = Object.keys(groupedLogs);

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={20} color="#475569" />
                </TouchableOpacity>
                <Text style={styles.title}>Histórico</Text>
                <TouchableOpacity style={styles.filterBtn}>
                    <Ionicons name="filter" size={20} color="#475569" />
                </TouchableOpacity>
            </View>

            {/* Profile Filter */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterScroll}
                contentContainerStyle={styles.filterContent}
            >
                {['Todos', user?.name?.split(' ')[0] || 'Eu'].map((name, i) => (
                    <TouchableOpacity
                        key={name}
                        style={[styles.filterTab, filterProfile === (i === 0 ? 'all' : 'me') && styles.filterTabActive]}
                        onPress={() => setFilterProfile(i === 0 ? 'all' : 'me')}
                    >
                        <Text style={[styles.filterTabText, filterProfile === (i === 0 ? 'all' : 'me') && styles.filterTabTextActive]}>
                            {name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Log List */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
            >
                {dateGroups.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIcon}>
                            <Ionicons name="time-outline" size={48} color={`${COLORS.primary}60`} />
                        </View>
                        <Text style={styles.emptyTitle}>Sem registros</Text>
                        <Text style={styles.emptySubtext}>Seus registros de doses aparecerão aqui.</Text>
                    </View>
                ) : (
                    dateGroups.map((dateLabel) => (
                        <View key={dateLabel} style={styles.dateGroup}>
                            <Text style={styles.dateLabelText}>{dateLabel}</Text>
                            <View style={styles.logCards}>
                                {groupedLogs[dateLabel].map((log) => (
                                    <View key={log.id} style={styles.logCard}>
                                        <View style={styles.logIconWrap}>
                                            <MaterialCommunityIcons name="pill" size={20} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.logInfo}>
                                            <Text style={styles.logMedName}>{log.medicationName || 'Medicamento'}</Text>
                                            <Text style={styles.logDetails}>
                                                {log.amount}{log.unit}
                                                {log.weightKg ? ` • ${log.weightKg}kg` : ''}
                                            </Text>
                                        </View>
                                        <View style={styles.logMeta}>
                                            <Text style={styles.logTime}>{formatTime(log.loggedAt)}</Text>
                                            <View style={styles.logDot} />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    ))
                )}
                <View style={styles.endOfList}>
                    <Text style={styles.endOfListText}>
                        {dateGroups.length > 0 ? 'Fim do histórico' : ''}
                    </Text>
                </View>
            </ScrollView>

            {/* Share Button */}
            {logs.length > 0 && (
                <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.9}>
                    <Ionicons name="share-outline" size={20} color="white" />
                    <Text style={styles.shareButtonText}>Compartilhar com Médico</Text>
                </TouchableOpacity>
            )}

            {/* Bottom Nav */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
                    <Ionicons name="grid-outline" size={22} color={COLORS.textMuted} />
                    <Text style={[styles.navLabel, { color: COLORS.textMuted }]}>Início</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Cabinet')}>
                    <Ionicons name="medical-outline" size={22} color={COLORS.textMuted} />
                    <Text style={[styles.navLabel, { color: COLORS.textMuted }]}>Armário</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <View style={styles.navActiveDot} />
                    <Ionicons name="time" size={22} color={COLORS.primary} />
                    <Text style={[styles.navLabel, { color: COLORS.primary }]}>Histórico</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.backgroundLight },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
    },
    backBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card, borderWidth: 1, borderColor: '#E2E8F0',
    },
    title: { fontSize: 20, fontWeight: '700', color: '#0F172A' },
    filterBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        ...SHADOWS.card, borderWidth: 1, borderColor: '#E2E8F0',
    },
    filterScroll: { maxHeight: 48, marginTop: 4 },
    filterContent: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
    filterTab: {
        paddingHorizontal: 20, paddingVertical: 8,
        borderRadius: RADIUS.full, backgroundColor: 'white',
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    filterTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    filterTabText: { fontSize: 14, fontWeight: '500', color: '#475569' },
    filterTabTextActive: { color: COLORS.primaryContent, fontWeight: '700' },
    listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 180, gap: 16 },
    emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
    emptyIcon: {
        width: 96, height: 96, borderRadius: 48,
        backgroundColor: `${COLORS.primary}10`,
        alignItems: 'center', justifyContent: 'center',
    },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textMain },
    emptySubtext: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
    dateGroup: { gap: 8 },
    dateLabelText: {
        fontSize: 11, fontWeight: '700', color: '#94A3B8',
        letterSpacing: 1.2, textTransform: 'uppercase', paddingLeft: 4,
    },
    logCards: { gap: 8 },
    logCard: {
        flexDirection: 'row', alignItems: 'center', gap: 14,
        backgroundColor: 'white', borderRadius: RADIUS.lg,
        padding: 16, ...SHADOWS.card,
        borderWidth: 1, borderColor: 'transparent',
    },
    logIconWrap: {
        width: 46, height: 46, borderRadius: 14,
        backgroundColor: `${COLORS.primary}15`,
        alignItems: 'center', justifyContent: 'center',
    },
    logInfo: { flex: 1 },
    logMedName: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
    logDetails: { fontSize: 13, fontWeight: '500', color: '#64748B', marginTop: 2 },
    logMeta: { alignItems: 'flex-end', gap: 6 },
    logTime: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
    logDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
    endOfList: { alignItems: 'center', paddingVertical: 20 },
    endOfListText: { fontSize: 12, color: '#CBD5E1', fontStyle: 'italic' },
    shareButton: {
        position: 'absolute',
        bottom: 86, left: 20, right: 20,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
        backgroundColor: '#0F172A',
        borderRadius: RADIUS.full,
        paddingVertical: 16,
        ...SHADOWS.card,
    },
    shareButtonText: { fontSize: 15, fontWeight: '700', color: 'white' },
    bottomNav: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
        backgroundColor: 'white',
        paddingBottom: 20, paddingTop: 10,
        borderTopWidth: 1, borderTopColor: '#E8F1EE',
        position: 'absolute', bottom: 0, left: 0, right: 0,
    },
    navItem: { alignItems: 'center', gap: 3, position: 'relative' },
    navLabel: { fontSize: 10, fontWeight: '600' },
    navActiveDot: {
        position: 'absolute',
        top: -4, right: -2,
        width: 8, height: 8,
        borderRadius: 4, backgroundColor: COLORS.primary,
    },
});
