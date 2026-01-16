import { createContext, useContext, useState, ReactNode } from 'react';

export type AccessibilityMode = 'normal' | 'blind' | 'deaf';
export type Screen = 
  | 'welcome'
  | 'accessibility'
  | 'parent-login'
  | 'pin-setup'
  | 'child-profile'
  | 'disclaimer'
  | 'setup-guide'
  | 'readiness-checklist'
  | 'main-dashboard'
  | 'emotion-game'
  | 'sound-game'
  | 'direction-game'
  | 'session-complete'
  | 'parent-dashboard'
  | 'settings';

export interface ChildProfile {
  name: string;
  age: number;
  accessibilityMode: AccessibilityMode;
  language: string;
}

export interface SessionData {
  gameType: 'emotion' | 'sound' | 'direction';
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timestamp: Date;
  responseTime: number[];
  difficulty: string;
}

export interface GameSettings {
  nvldEnabled: boolean;
  apdEnabled: boolean;
  lpdEnabled: boolean;
  dailySessionLimit: number;
  sessionDuration: number;
}

interface AppContextType {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
  accessibilityMode: AccessibilityMode;
  setAccessibilityMode: (mode: AccessibilityMode) => void;
  parentPin: string;
  setParentPin: (pin: string) => void;
  isParentAuthenticated: boolean;
  setIsParentAuthenticated: (auth: boolean) => void;
  childProfile: ChildProfile | null;
  setChildProfile: (profile: ChildProfile) => void;
  sessions: SessionData[];
  addSession: (session: SessionData) => void;
  currentGameType: 'emotion' | 'sound' | 'direction' | null;
  setCurrentGameType: (type: 'emotion' | 'sound' | 'direction' | null) => void;
  gameSettings: GameSettings;
  setGameSettings: (settings: GameSettings) => void;
  todaySessionCount: number;
  incrementSessionCount: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  const [accessibilityMode, setAccessibilityMode] = useState<AccessibilityMode>('normal');
  const [parentPin, setParentPin] = useState<string>('');
  const [isParentAuthenticated, setIsParentAuthenticated] = useState<boolean>(false);
  const [childProfile, setChildProfile] = useState<ChildProfile | null>(null);
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [currentGameType, setCurrentGameType] = useState<'emotion' | 'sound' | 'direction' | null>(null);
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    nvldEnabled: true,
    apdEnabled: true,
    lpdEnabled: true,
    dailySessionLimit: 3,
    sessionDuration: 15,
  });
  const [todaySessionCount, setTodaySessionCount] = useState<number>(0);

  const addSession = (session: SessionData) => {
    setSessions(prev => [...prev, session]);
  };

  const incrementSessionCount = () => {
    setTodaySessionCount(prev => prev + 1);
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        accessibilityMode,
        setAccessibilityMode,
        parentPin,
        setParentPin,
        isParentAuthenticated,
        setIsParentAuthenticated,
        childProfile,
        setChildProfile,
        sessions,
        addSession,
        currentGameType,
        setCurrentGameType,
        gameSettings,
        setGameSettings,
        todaySessionCount,
        incrementSessionCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
