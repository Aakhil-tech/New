import { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AccessibilitySelection } from './components/AccessibilitySelection';
import { ParentLogin } from './components/ParentLogin';
import { PinSetup } from './components/PinSetup';
import { ChildProfileSetup } from './components/ChildProfileSetup';
import { DisclaimerScreen } from './components/DisclaimerScreen';
import { SetupGuide } from './components/SetupGuide';
import { ReadinessChecklist } from './components/ReadinessChecklist';
import { MainDashboard } from './components/MainDashboard';
import { EmotionGame } from './components/games/EmotionGame';
import { SoundGame } from './components/games/SoundGame';
import { DirectionGame } from './components/games/DirectionGame';
import { SessionComplete } from './components/SessionComplete';
import { ParentDashboard } from './components/ParentDashboard';
import { Settings } from './components/Settings';
import { AppProvider, useApp } from './context/AppContext';

function AppContent() {
  const { currentScreen, accessibilityMode } = useApp();

  useEffect(() => {
    // Add high contrast class if needed
    if (accessibilityMode === 'blind') {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [accessibilityMode]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'accessibility':
        return <AccessibilitySelection />;
      case 'parent-login':
        return <ParentLogin />;
      case 'pin-setup':
        return <PinSetup />;
      case 'child-profile':
        return <ChildProfileSetup />;
      case 'disclaimer':
        return <DisclaimerScreen />;
      case 'setup-guide':
        return <SetupGuide />;
      case 'readiness-checklist':
        return <ReadinessChecklist />;
      case 'main-dashboard':
        return <MainDashboard />;
      case 'emotion-game':
        return <EmotionGame />;
      case 'sound-game':
        return <SoundGame />;
      case 'direction-game':
        return <DirectionGame />;
      case 'session-complete':
        return <SessionComplete />;
      case 'parent-dashboard':
        return <ParentDashboard />;
      case 'settings':
        return <Settings />;
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {renderScreen()}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
