import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    SafeAreaView, ScrollView, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { getCurrentUser, saveLocalMedication } from '../services/localStorage';

const MED_TYPES = [
    { key: 'liquid', label: 'Líquido', icon: 'water' },
    { key: 'tablet', label: 'Comprimido', icon: 'pill' },
    { key: 'other', label: 'Outro', icon: 'medical' },
];

const UNITS = ['mg', 'ml', 'drops', 'mcg', 'units', 'g'];

export default function AddMedicationScreen({ navigation }) {
    const [name, setName] = useState('');
    const [type, setType] = useState('tablet');
    const [strength, setStrength] = useState('');
    const [strengthUnit, setStrengthUnit] = useState('mg');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [focused, setFocused] = useState(null);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Campo obrigatório', 'Por favor, informe o nome do medicamento.');
            return;
        }
        setSaving(true);
        try {
            const user = await getCurrentUser();
            if (!user) {
                Alert.alert('Erro', 'Usuário não encontrado. Faça login novamente.');
                return;
            }
            await saveLocalMedication({
                userId: user.userId,
                name: name.trim(),
                type,
                strength: strength ? parseFloat(strength) : null,
                strengthUnit,
                notes: notes.trim(),
            });
            navigation.goBack();
        } catch (err) {
            Alert.alert('Erro', 'Não foi possível salvar o medicamento.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
                        <Text style={styles.cancelText}>Cancelar</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Adicionar Medicamento</Text>
                    <TouchableOpacity
                        style={[styles.saveBtn, saving && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={saving}
                    >
                        <Text style={styles.saveBtnText}>{saving ? 'Salvando...' : 'Salvar'}</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Scan Label Banner */}
                    <TouchableOpacity style={styles.scanBanner} activeOpacity={0.85}>
                        <View style={styles.scanIconContainer}>
                            <Ionicons name="camera-outline" size={32} color={COLORS.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.scanTitle}>Escanear Rótulo</Text>
                            <Text style={styles.scanSubtitle}>Tire uma foto da embalagem para preencher automaticamente</Text>
                        </View>
                        <View style={styles.aiBadge}>
                            <Text style={styles.aiText}>IA</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Name Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>NOME DO MEDICAMENTO</Text>
                        <View style={[styles.inputWrapper, focused === 'name' && styles.inputFocused]}>
                            <Ionicons name="medical" size={20} color={focused === 'name' ? COLORS.primary : COLORS.textMuted} style={styles.inputIcon} />
                            <TextInput
                                style={styles.textInput}
                                placeholder="ex: Ibuprofeno"
                                placeholderTextColor="#CBD5E1"
                                value={name}
                                onChangeText={setName}
                                onFocus={() => setFocused('name')}
                                onBlur={() => setFocused(null)}
                                autoCapitalize="sentences"
                            />
                        </View>
                    </View>

                    {/* Type Toggle */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>TIPO</Text>
                        <View style={styles.typeToggle}>
                            {MED_TYPES.map((t) => (
                                <TouchableOpacity
                                    key={t.key}
                                    style={[styles.typeOption, type === t.key && styles.typeOptionActive]}
                                    onPress={() => setType(t.key)}
                                >
                                    <MaterialCommunityIcons
                                        name={t.icon}
                                        size={20}
                                        color={type === t.key ? COLORS.primaryContent : COLORS.textMuted}
                                    />
                                    <Text style={[styles.typeOptionText, type === t.key && styles.typeOptionTextActive]}>
                                        {t.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Strength Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>CONCENTRAÇÃO / DOSAGEM</Text>
                        <View style={styles.strengthRow}>
                            <View style={[styles.inputWrapper, { flex: 1 }, focused === 'strength' && styles.inputFocused]}>
                                <Ionicons name="flask-outline" size={20} color={focused === 'strength' ? COLORS.primary : COLORS.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="ex: 100"
                                    placeholderTextColor="#CBD5E1"
                                    value={strength}
                                    onChangeText={setStrength}
                                    onFocus={() => setFocused('strength')}
                                    onBlur={() => setFocused(null)}
                                    keyboardType="numeric"
                                />
                            </View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.unitScroll}
                                contentContainerStyle={styles.unitScrollContent}
                            >
                                {UNITS.map((u) => (
                                    <TouchableOpacity
                                        key={u}
                                        style={[styles.unitChip, strengthUnit === u && styles.unitChipActive]}
                                        onPress={() => setStrengthUnit(u)}
                                    >
                                        <Text style={[styles.unitChipText, strengthUnit === u && styles.unitChipTextActive]}>{u}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                        <Text style={styles.helperText}>Informe o valor e a unidade. Ex: 250 mg, 5 ml</Text>
                    </View>

                    {/* Notes */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>INSTRUÇÕES / OBSERVAÇÕES</Text>
                        <View style={[styles.inputWrapper, styles.textAreaWrapper, focused === 'notes' && styles.inputFocused]}>
                            <TextInput
                                style={[styles.textInput, styles.textArea]}
                                placeholder="Tomar com alimentos, manter refrigerado..."
                                placeholderTextColor="#CBD5E1"
                                value={notes}
                                onChangeText={setNotes}
                                onFocus={() => setFocused('notes')}
                                onBlur={() => setFocused(null)}
                                multiline
                                numberOfLines={3}
                                textAlignVertical="top"
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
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
        borderBottomWidth: 1,
        borderBottomColor: '#E8F1EE',
        backgroundColor: 'white',
    },
    cancelBtn: { padding: 4 },
    cancelText: { fontSize: 15, color: COLORS.textMuted, fontWeight: '500' },
    headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textMain },
    saveBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
        ...SHADOWS.soft,
    },
    saveBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryContent },
    scrollContent: { padding: 20, gap: 20, paddingBottom: 60 },
    scanBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: COLORS.mintSoft,
        borderRadius: RADIUS.lg,
        padding: 18,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: `${COLORS.primary}50`,
    },
    scanIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.card,
    },
    scanTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textMain },
    scanSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 3, lineHeight: 16 },
    aiBadge: {
        backgroundColor: `${COLORS.primary}20`,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: RADIUS.full,
    },
    aiText: { fontSize: 10, fontWeight: '700', color: COLORS.primaryDark, letterSpacing: 0.5 },
    inputGroup: { gap: 8 },
    inputLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.textMuted,
        letterSpacing: 1.5,
        paddingLeft: 4,
        textTransform: 'uppercase',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: RADIUS.lg,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        ...SHADOWS.card,
    },
    inputFocused: {
        borderColor: COLORS.primary,
        backgroundColor: 'white',
    },
    inputIcon: { marginRight: 10 },
    textInput: { flex: 1, fontSize: 16, fontWeight: '500', color: COLORS.textMain },
    typeToggle: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderRadius: RADIUS.full,
        padding: 4,
        ...SHADOWS.card,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    typeOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: RADIUS.full,
    },
    typeOptionActive: { backgroundColor: COLORS.primary },
    typeOptionText: { fontSize: 13, fontWeight: '500', color: COLORS.textMuted },
    typeOptionTextActive: { color: COLORS.primaryContent, fontWeight: '700' },
    strengthRow: { gap: 10 },
    unitScroll: { flexGrow: 0 },
    unitScrollContent: { flexDirection: 'row', gap: 8 },
    unitChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    unitChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    unitChipText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
    unitChipTextActive: { color: COLORS.primaryContent },
    helperText: { fontSize: 11, color: COLORS.textMuted, paddingLeft: 4, marginTop: -4 },
    textAreaWrapper: { paddingVertical: 12 },
    textArea: { height: 80, textAlignVertical: 'top' },
});
