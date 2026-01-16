import * as fs from 'fs';
import * as path from 'path';
import { ChildProfile, SessionData, GameSettings, ParentAuth } from '../types';

const DATA_DIR = path.join(__dirname, '../../data');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class DataStore {
  private profiles: Map<string, ChildProfile> = new Map();
  private sessions: Map<string, SessionData> = new Map();
  private settings: Map<string, GameSettings> = new Map();
  private auth: Map<string, ParentAuth> = new Map();

  constructor() {
    this.loadData();
  }

  private loadData() {
    // Load profiles
    if (fs.existsSync(PROFILES_FILE)) {
      const data = JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf-8'));
      this.profiles = new Map(Object.entries(data));
    }

    // Load sessions
    if (fs.existsSync(SESSIONS_FILE)) {
      const data = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
      this.sessions = new Map(Object.entries(data));
    }

    // Load settings
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
      this.settings = new Map(Object.entries(data));
    }

    // Load auth
    if (fs.existsSync(AUTH_FILE)) {
      const data = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
      this.auth = new Map(Object.entries(data));
    }
  }

  private saveData() {
    // Save profiles
    const profilesObj = Object.fromEntries(this.profiles);
    fs.writeFileSync(PROFILES_FILE, JSON.stringify(profilesObj, null, 2));

    // Save sessions
    const sessionsObj = Object.fromEntries(this.sessions);
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessionsObj, null, 2));

    // Save settings
    const settingsObj = Object.fromEntries(this.settings);
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settingsObj, null, 2));

    // Save auth
    const authObj = Object.fromEntries(this.auth);
    fs.writeFileSync(AUTH_FILE, JSON.stringify(authObj, null, 2));
  }

  // Profile methods
  createProfile(profile: Omit<ChildProfile, 'id' | 'createdAt' | 'updatedAt'>): ChildProfile {
    const id = `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    const newProfile: ChildProfile = {
      ...profile,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.profiles.set(id, newProfile);
    this.saveData();
    return newProfile;
  }

  getProfile(id: string): ChildProfile | undefined {
    return this.profiles.get(id);
  }

  getAllProfiles(): ChildProfile[] {
    return Array.from(this.profiles.values());
  }

  updateProfile(id: string, updates: Partial<Omit<ChildProfile, 'id' | 'createdAt'>>): ChildProfile | null {
    const profile = this.profiles.get(id);
    if (!profile) return null;

    const updated: ChildProfile = {
      ...profile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.profiles.set(id, updated);
    this.saveData();
    return updated;
  }

  deleteProfile(id: string): boolean {
    const deleted = this.profiles.delete(id);
    if (deleted) {
      // Also delete related sessions, settings, and auth
      Array.from(this.sessions.values())
        .filter(s => s.profileId === id)
        .forEach(s => this.sessions.delete(s.id));
      
      this.settings.delete(id);
      this.auth.delete(id);
      this.saveData();
    }
    return deleted;
  }

  // Session methods
  createSession(session: Omit<SessionData, 'id' | 'createdAt'>): SessionData {
    const id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newSession: SessionData = {
      ...session,
      id,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(id, newSession);
    this.saveData();
    return newSession;
  }

  getSession(id: string): SessionData | undefined {
    return this.sessions.get(id);
  }

  getSessionsByProfile(profileId: string): SessionData[] {
    return Array.from(this.sessions.values()).filter(s => s.profileId === profileId);
  }

  getAllSessions(): SessionData[] {
    return Array.from(this.sessions.values());
  }

  // Settings methods
  createOrUpdateSettings(profileId: string, settings: Omit<GameSettings, 'id' | 'profileId' | 'updatedAt'>): GameSettings {
    const existing = this.settings.get(profileId);
    let updated: GameSettings;

    if (existing) {
      updated = {
        ...existing,
        ...settings,
        updatedAt: new Date().toISOString(),
      };
    } else {
      updated = {
        ...settings,
        id: `settings_${profileId}`,
        profileId,
        updatedAt: new Date().toISOString(),
      };
    }

    this.settings.set(profileId, updated);
    this.saveData();
    return updated;
  }

  getSettings(profileId: string): GameSettings | undefined {
    return this.settings.get(profileId);
  }

  // Auth methods
  createOrUpdateAuth(profileId: string, pin: string): ParentAuth {
    const auth: ParentAuth = {
      profileId,
      pin, // In production, hash this!
      createdAt: this.auth.get(profileId)?.createdAt || new Date().toISOString(),
    };
    this.auth.set(profileId, auth);
    this.saveData();
    return auth;
  }

  verifyPin(profileId: string, pin: string): boolean {
    const auth = this.auth.get(profileId);
    return auth?.pin === pin;
  }

  getAuth(profileId: string): ParentAuth | undefined {
    return this.auth.get(profileId);
  }
}

export const dataStore = new DataStore();
