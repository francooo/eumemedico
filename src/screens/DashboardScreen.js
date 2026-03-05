import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet,
    SafeAreaView, RefreshControl, Dimensions
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser } from '../services/localStorage';
import { getLocalMedications } from '../services/localStorage';
import { getLocalDoseLogs } from '../services/localStorage';
import { getLocalWeightLogs } from '../services/localStorage';

const { width } = Dimensions.get('window');

const GREETINGS = ['Bom dia', 'Boa tarde', 'Boa noite'];

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return GREETINGS[0];
    if (hour < 18) return GREETINGS[1];
    return GREETINGS[2];
}

function formatDate() {
    const now = new Date();
    const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    return `${now.getDate()} ${months[now.getMonth()]} • ${days[now.getDay()]}`;
}

export default function DashboardScreen({ navigation }) {
    const [user, setUser] = useState(null);
    const [medications, setMedications] = useState([]);
    const [doseLogs, setDoseLogs] = useState([]);
    const [weightLogs, setWeightLogs] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        if (currentUser) {
            const meds = await getLocalMedications(currentUser.userId);
            const logs = await getLocalDoseLogs(currentUser.userId);
            const weights = await getLocalWeightLogs(currentUser.userId);
            setMedications(meds);
            setDoseLogs(logs);
            setWeightLogs(weights);
        }
    }, []);

    useEffect(() => {
        loadData();
        const unsubscribe = navigation.addListener('focus', loadData);
        return unsubscribe;
    }, [navigation, loadData]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, [loadData]);

    const latestWeight = weightLogs[0];
    const nextMedication = medications[0];
    const todayLogs = doseLogs.filter(l => {
        const logDate = new Date(l.loggedAt);
        const today = new Date();
        return logDate.toDateString() === today.toDateString();
    });

    const allDosedToday = medications.length > 0 && todayLogs.length >= medications.length;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>{getGreeting()}, {user?.name?.split(' ')[0] || 'Usuário'}</Text>
                    <Text style={styles.dateText}>{formatDate()}</Text>
                </View>
                <TouchableOpacity
                    style={styles.notifButton}
                    onPress={() => navigation.navigate('History')}
                >
                    <Ionicons name="notifications-outline" size={26} color={COLORS.textMuted} />
                    {todayLogs.length === 0 && medications.length > 0 && (
                        <View style={styles.notifBadge} />
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
            >
                {/* Next Dose Card */}
                {nextMedication ? (
                    <TouchableOpacity
                        style={styles.nextDoseCard}
                        onPress={() => navigation.navigate('DoseLogger', { medication: nextMedication })}
                        activeOpacity={0.9}
                    >
                        <View style={styles.cardAccent} />
                        <View style={styles.nextDoseContent}>
                            <View style={styles.nextDoseLeft}>
                                <View style={styles.medIconWrapper}>
                                    <MaterialCommunityIcons name="pill" size={24} color={COLORS.lavender} />
                                </View>
                                <View>
                                    <Text style={styles.medName}>{nextMedication.name}</Text>
                                    <Text style={styles.medDetails}>
                                        {nextMedication.strength}{nextMedication.strengthUnit} • {nextMedication.type === 'liquid' ? 'Líquido' : nextMedication.type === 'tablet' ? 'Comprimido' : 'Outro'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.dueBadge}>
                                <Ionicons name="time-outline" size={12} color={COLORS.rose} />
                                <Text style={styles.dueText}>Agora</Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.logNowButton}
                            onPress={() => navigation.navigate('DoseLogger', { medication: nextMedication })}
                        >
                            <Ionicons name="checkmark" size={18} color={COLORS.primaryContent} />
                            <Text style={styles.logNowText}>Registrar</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.emptyCard}
                        onPress={() => navigation.navigate('Cabinet')}
                        activeOpacity={0.9}
                    >
                        <MaterialCommunityIcons name="pill-multiple" size={36} color={COLORS.primary} />
                        <Text style={styles.emptyCardTitle}>Adicione seus medicamentos</Text>
                        <Text style={styles.emptyCardSub}>Toque para adicionar ao armário</Text>
                    </TouchableOpacity>
                )}

                {/* Mini Widgets */}
                <View style={styles.widgetsRow}>
                    {/* Weight Widget */}
                    <TouchableOpacity
                        style={styles.widgetCard}
                        onPress={() => navigation.navigate('WeightCheck')}
                        activeOpacity={0.85}
                    >
                        <View style={styles.widgetHeader}>
                            <View>
                                <Text style={styles.widgetLabel}>Peso</Text>
                                <Text style={styles.widgetValue}>
                                    {latestWeight ? `${latestWeight.weightKg}` : '--'}
                                    <Text style={styles.widgetUnit}> kg</Text>
                                </Text>
                            </View>
                            <View style={styles.widgetIconBg}>
                                <MaterialCommunityIcons name="scale-bathroom" size={18} color={COLORS.primary} />
                            </View>
                        </View>
                        {/* Mini sparkline */}
                        <View style={styles.sparkline}>
                            <View style={[styles.sparkBar, { height: 8, opacity: 0.3 }]} />
                            <View style={[styles.sparkBar, { height: 14, opacity: 0.5 }]} />
                            <View style={[styles.sparkBar, { height: 10, opacity: 0.4 }]} />
                            <View style={[styles.sparkBar, { height: 18, opacity: 0.7 }]} />
                            <View style={[styles.sparkBar, { height: 22, opacity: 1 }]} />
                        </View>
                        <Text style={styles.widgetSub}>
                            {latestWeight ? 'Último registro' : 'Toque para registrar'}
                        </Text>
                    </TouchableOpacity>

                    {/* Upcoming Widget */}
                    <View style={styles.widgetCard}>
                        <View style={styles.widgetHeader}>
                            <View>
                                <Text style={styles.widgetLabel}>Próximo</Text>
                                <Text style={[styles.widgetValue, { fontSize: 16 }]} numberOfLines={1}>
                                    {medications.length > 1 ? medications[1]?.name : medications[0]?.name || '--'}
                                </Text>
                            </View>
                            <View style={[styles.widgetIconBg, { backgroundColor: `${COLORS.lavender}20` }]}>
                                <Ionicons name="calendar-outline" size={18} color={COLORS.lavender} />
                            </View>
                        </View>
                        <View style={styles.scheduleRow}>
                            <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
                            <Text style={styles.scheduleText}>
                                {medications.length > 0 ? 'Conforme horário' : 'Sem medicamentos'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Today's Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>HOJE</Text>
                    <TouchableOpacity
                        style={styles.summaryCard}
                        onPress={() => navigation.navigate('History')}
                        activeOpacity={0.85}
                    >
                        <View style={styles.summaryLeft}>
                            <View style={[styles.summaryIcon, { backgroundColor: allDosedToday ? '#DCFCE7' : '#FEF3C7' }]}>
                                <Ionicons
                                    name={allDosedToday ? 'checkmark-circle' : 'alert-circle'}
                                    size={22}
                                    color={allDosedToday ? '#16A34A' : '#F59E0B'}
                                />
                            </View>
                            <View>
                                <Text style={styles.summaryTitle}>
                                    {allDosedToday ? 'Todas as doses registradas' : `${todayLogs.length}/${medications.length} doses registradas`}
                                </Text>
                                <Text style={styles.summarySubText}>
                                    {allDosedToday ? 'Ótimo trabalho hoje! 🎉' : 'Continue registrando'}
                                </Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={COLORS.lavender} />
                    </TouchableOpacity>
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>AÇÕES RÁPIDAS</Text>
                    <View style={styles.quickActionsGrid}>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => navigation.navigate('Cabinet')}
                        >
                            <View style={[styles.qaIcon, { backgroundColor: `${COLORS.primary}15` }]}>
                                <MaterialCommunityIcons name="medical-bag" size={22} color={COLORS.primary} />
                            </View>
                            <Text style={styles.qaText}>Armário</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => navigation.navigate('DoseLogger', {})}
                        >
                            <View style={[styles.qaIcon, { backgroundColor: `${COLORS.lavender}25` }]}>
                                <Ionicons name="add-circle-outline" size={22} color={COLORS.lavender} />
                            </View>
                            <Text style={styles.qaText}>Registrar Dose</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => navigation.navigate('WeightCheck')}
                        >
                            <View style={[styles.qaIcon, { backgroundColor: '#EFF6FF' }]}>
                                <MaterialCommunityIcons name="scale-bathroom" size={22} color="#3B82F6" />
                            </View>
                            <Text style={styles.qaText}>Registrar Peso</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickAction}
                            onPress={() => navigation.navigate('History')}
                        >
                            <View style={[styles.qaIcon, { backgroundColor: '#FFF7ED' }]}>
                                <Ionicons name="time-outline" size={22} color="#F97316" />
                            </View>
                            <Text style={styles.qaText}>Histórico</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('DoseLogger', {})}
                activeOpacity={0.85}
            >
                <Ionicons name="add" size={30} color={COLORS.primaryContent} />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundLight,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 8,
    },
    greeting: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textMain,
        letterSpacing: -0.3,
    },
    dateText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.lavender,
        letterSpacing: 1.5,
        marginTop: 4,
        textTransform: 'uppercase',
    },
    notifButton: {
        position: 'relative',
        padding: 4,
    },
    notifBadge: {
        position: 'absolute',
        top: 4,
        right: 4,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.rose,
        borderWidth: 2,
        borderColor: COLORS.backgroundLight,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
        paddingTop: 8,
        gap: 16,
    },
    nextDoseCard: {
        backgroundColor: 'white',
        borderRadius: RADIUS.lg,
        padding: 20,
        ...SHADOWS.soft,
        overflow: 'hidden',
        position: 'relative',
    },
    cardAccent: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 5,
        backgroundColor: COLORS.lavender,
        borderTopLeftRadius: RADIUS.lg,
        borderBottomLeftRadius: RADIUS.lg,
    },
    nextDoseContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingLeft: 12,
    },
    nextDoseLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    medIconWrapper: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: `${COLORS.lavender}20`,
        alignItems: 'center',
        justifyContent: 'center',
    },
    medName: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textMain,
    },
    medDetails: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontWeight: '500',
        marginTop: 2,
    },
    dueBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.roseLight,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: RADIUS.full,
    },
    dueText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.rose,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    logNowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.full,
        paddingVertical: 12,
        gap: 6,
        marginLeft: 17,
        ...SHADOWS.glow,
    },
    logNowText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primaryContent,
    },
    emptyCard: {
        backgroundColor: 'white',
        borderRadius: RADIUS.lg,
        padding: 32,
        alignItems: 'center',
        gap: 8,
        ...SHADOWS.card,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: `${COLORS.primary}40`,
    },
    emptyCardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textMain,
    },
    emptyCardSub: {
        fontSize: 13,
        color: COLORS.textMuted,
    },
    widgetsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    widgetCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: RADIUS.md,
        padding: 16,
        height: 140,
        justifyContent: 'space-between',
        ...SHADOWS.card,
        overflow: 'hidden',
    },
    widgetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    widgetLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.lavender,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    widgetValue: {
        fontSize: 26,
        fontWeight: '700',
        color: COLORS.textMain,
        marginTop: 4,
    },
    widgetUnit: {
        fontSize: 13,
        fontWeight: '400',
        color: COLORS.textMuted,
    },
    widgetIconBg: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: `${COLORS.primary}15`,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sparkline: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 4,
        height: 24,
    },
    sparkBar: {
        flex: 1,
        borderRadius: 3,
        backgroundColor: COLORS.primary,
    },
    widgetSub: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontWeight: '500',
    },
    scheduleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 'auto',
    },
    scheduleText: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    section: {
        gap: 10,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.lavender,
        letterSpacing: 1.5,
        paddingLeft: 4,
        textTransform: 'uppercase',
    },
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'white',
        borderRadius: RADIUS.md,
        padding: 16,
        ...SHADOWS.card,
    },
    summaryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    summaryIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
    },
    summaryTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textMain,
    },
    summarySubText: {
        fontSize: 12,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    quickAction: {
        width: (width - 60) / 4,
        alignItems: 'center',
        gap: 6,
    },
    qaIcon: {
        width: 52,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qaText: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.textMain,
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 90,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.glow,
    },
});
