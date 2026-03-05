import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    CURRENT_USER: '@eu_me_medico:current_user',
    PROFILES: '@eu_me_medico:profiles',
    MEDICATIONS: '@eu_me_medico:medications',
    DOSE_LOGS: '@eu_me_medico:dose_logs',
    WEIGHT_LOGS: '@eu_me_medico:weight_logs',
    ONBOARDED: '@eu_me_medico:onboarded',
};

// ===== PROFILES =====
export const getLocalProfiles = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.PROFILES);
        return data ? JSON.parse(data) : [];
    } catch { return []; }
};

export const saveLocalProfile = async (profile) => {
    const profiles = await getLocalProfiles();
    const newProfile = { ...profile, id: Date.now().toString(), createdAt: new Date().toISOString() };
    profiles.push(newProfile);
    await AsyncStorage.setItem(KEYS.PROFILES, JSON.stringify(profiles));
    return newProfile;
};

export const getCurrentUser = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.CURRENT_USER);
        return data ? JSON.parse(data) : null;
    } catch { return null; }
};

export const setCurrentUser = async (user) => {
    await AsyncStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
};

// ===== MEDICATIONS =====
export const getLocalMedications = async (userId) => {
    try {
        const data = await AsyncStorage.getItem(KEYS.MEDICATIONS);
        const all = data ? JSON.parse(data) : [];
        return all.filter(m => m.userId === userId);
    } catch { return []; }
};

export const saveLocalMedication = async (medication) => {
    const all = await getAllLocalMedications();
    const newMed = { ...medication, id: Date.now().toString(), createdAt: new Date().toISOString() };
    all.push(newMed);
    await AsyncStorage.setItem(KEYS.MEDICATIONS, JSON.stringify(all));
    return newMed;
};

export const getAllLocalMedications = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.MEDICATIONS);
        return data ? JSON.parse(data) : [];
    } catch { return []; }
};

export const deleteLocalMedication = async (id) => {
    const all = await getAllLocalMedications();
    const filtered = all.filter(m => m.id !== id);
    await AsyncStorage.setItem(KEYS.MEDICATIONS, JSON.stringify(filtered));
};

// ===== DOSE LOGS =====
export const getLocalDoseLogs = async (userId) => {
    try {
        const data = await AsyncStorage.getItem(KEYS.DOSE_LOGS);
        const all = data ? JSON.parse(data) : [];
        return all.filter(d => d.userId === userId).sort((a, b) =>
            new Date(b.loggedAt) - new Date(a.loggedAt)
        );
    } catch { return []; }
};

export const saveLocalDoseLog = async (log) => {
    const all = await getAllLocalDoseLogs();
    const newLog = { ...log, id: Date.now().toString(), loggedAt: new Date().toISOString() };
    all.push(newLog);
    await AsyncStorage.setItem(KEYS.DOSE_LOGS, JSON.stringify(all));
    return newLog;
};

export const getAllLocalDoseLogs = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.DOSE_LOGS);
        return data ? JSON.parse(data) : [];
    } catch { return []; }
};

// ===== WEIGHT LOGS =====
export const getLocalWeightLogs = async (userId) => {
    try {
        const data = await AsyncStorage.getItem(KEYS.WEIGHT_LOGS);
        const all = data ? JSON.parse(data) : [];
        return all.filter(w => w.userId === userId).sort((a, b) =>
            new Date(b.loggedAt) - new Date(a.loggedAt)
        );
    } catch { return []; }
};

export const saveLocalWeightLog = async (log) => {
    const all = await getAllLocalWeightLogs();
    const newLog = { ...log, id: Date.now().toString(), loggedAt: new Date().toISOString() };
    all.push(newLog);
    await AsyncStorage.setItem(KEYS.WEIGHT_LOGS, JSON.stringify(all));
    return newLog;
};

export const getAllLocalWeightLogs = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.WEIGHT_LOGS);
        return data ? JSON.parse(data) : [];
    } catch { return []; }
};

// ===== ONBOARDING =====
export const getOnboarded = async () => {
    try {
        const val = await AsyncStorage.getItem(KEYS.ONBOARDED);
        return val === 'true';
    } catch { return false; }
};

export const setOnboarded = async () => {
    await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
};
