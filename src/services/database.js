import axios from 'axios';

// Neon PostgreSQL connection string
// Since React Native cannot use native pg driver, we use a lightweight HTTP approach
const DB_CONFIG = {
    connectionString: "postgresql://neondb_owner:npg_lkjCtS59hAOL@ep-steep-surf-aigk4s8o-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
};

// We'll use the Neon HTTP driver via their REST API endpoint
const NEON_API_BASE = 'https://ep-steep-surf-aigk4s8o-pooler.c-4.us-east-1.aws.neon.tech';

const dbClient = axios.create({
    baseURL: NEON_API_BASE,
    headers: {
        'Authorization': `Basic ${btoa('neondb_owner:npg_lkjCtS59hAOL')}`,
        'Content-Type': 'application/json',
        'Neon-Connection-String': DB_CONFIG.connectionString,
    },
    timeout: 10000,
});

// Generic query function for Neon HTTP API
export const query = async (sql, params = []) => {
    try {
        const response = await dbClient.post('/query', {
            query: sql,
            params,
        });
        return response.data;
    } catch (error) {
        console.error('DB Query Error:', error?.response?.data || error.message);
        throw error;
    }
};

// ===== MEDICATIONS =====
export const getMedications = async (userId) => {
    try {
        const res = await query(
            `SELECT * FROM medications WHERE user_id = $1 ORDER BY created_at DESC`,
            [userId]
        );
        return res.rows || [];
    } catch {
        return [];
    }
};

export const addMedication = async (medication) => {
    const { user_id, name, type, strength, strength_unit, notes } = medication;
    try {
        const res = await query(
            `INSERT INTO medications (user_id, name, type, strength, strength_unit, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *`,
            [user_id, name, type, strength, strength_unit, notes]
        );
        return res.rows?.[0];
    } catch (err) {
        throw err;
    }
};

export const deleteMedication = async (id) => {
    try {
        await query(`DELETE FROM medications WHERE id = $1`, [id]);
        return true;
    } catch {
        return false;
    }
};

// ===== DOSE LOGS =====
export const getDoseLogs = async (userId) => {
    try {
        const res = await query(
            `SELECT dl.*, m.name as medication_name, m.type as medication_type
       FROM dose_logs dl
       LEFT JOIN medications m ON dl.medication_id = m.id
       WHERE dl.user_id = $1
       ORDER BY dl.logged_at DESC
       LIMIT 100`,
            [userId]
        );
        return res.rows || [];
    } catch {
        return [];
    }
};

export const logDose = async (doseLog) => {
    const { user_id, medication_id, amount, unit, weight_kg, logged_at, notes } = doseLog;
    try {
        const res = await query(
            `INSERT INTO dose_logs (user_id, medication_id, amount, unit, weight_kg, logged_at, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW()) RETURNING *`,
            [user_id, medication_id, amount, unit, weight_kg, logged_at || new Date().toISOString(), notes]
        );
        return res.rows?.[0];
    } catch (err) {
        throw err;
    }
};

// ===== WEIGHT LOGS =====
export const getWeightLogs = async (userId) => {
    try {
        const res = await query(
            `SELECT * FROM weight_logs WHERE user_id = $1 ORDER BY logged_at DESC LIMIT 20`,
            [userId]
        );
        return res.rows || [];
    } catch {
        return [];
    }
};

export const logWeight = async (userId, weightKg) => {
    try {
        const res = await query(
            `INSERT INTO weight_logs (user_id, weight_kg, logged_at) VALUES ($1, $2, NOW()) RETURNING *`,
            [userId, weightKg]
        );
        return res.rows?.[0];
    } catch (err) {
        throw err;
    }
};

// ===== USERS / PROFILES =====
export const getUserProfiles = async () => {
    try {
        const res = await query(`SELECT * FROM user_profiles ORDER BY created_at ASC`);
        return res.rows || [];
    } catch {
        return [];
    }
};

export const createProfile = async (profile) => {
    const { name, email, avatar_url } = profile;
    try {
        const res = await query(
            `INSERT INTO user_profiles (name, email, avatar_url, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *`,
            [name, email, avatar_url]
        );
        return res.rows?.[0];
    } catch (err) {
        throw err;
    }
};

// ===== SETUP TABLES (run once on first launch) =====
export const initializeDatabase = async () => {
    const tables = [
        `CREATE TABLE IF NOT EXISTS user_profiles (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(200),
      avatar_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )`,
        `CREATE TABLE IF NOT EXISTS medications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES user_profiles(id) ON DELETE CASCADE,
      name VARCHAR(200) NOT NULL,
      type VARCHAR(50) DEFAULT 'tablet',
      strength NUMERIC,
      strength_unit VARCHAR(20) DEFAULT 'mg',
      notes TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )`,
        `CREATE TABLE IF NOT EXISTS dose_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES user_profiles(id) ON DELETE CASCADE,
      medication_id INTEGER REFERENCES medications(id) ON DELETE SET NULL,
      amount NUMERIC NOT NULL,
      unit VARCHAR(20) DEFAULT 'ml',
      weight_kg NUMERIC,
      logged_at TIMESTAMP DEFAULT NOW(),
      notes TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )`,
        `CREATE TABLE IF NOT EXISTS weight_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES user_profiles(id) ON DELETE CASCADE,
      weight_kg NUMERIC NOT NULL,
      logged_at TIMESTAMP DEFAULT NOW()
    )`,
    ];

    for (const sql of tables) {
        try {
            await query(sql);
        } catch (err) {
            console.warn('Table init warning:', err.message);
        }
    }
    console.log('Database initialized');
};
