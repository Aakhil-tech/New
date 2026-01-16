import { motion } from 'motion/react';
import { useState } from 'react';
import { 
  ArrowLeft, 
  TrendingUp, 
  AlertCircle, 
  Settings, 
  Calendar,
  BarChart3,
  Brain,
  Shield,
  LogOut,
  User,
  Clock,
  Target,
  Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PinVerification } from './PinVerification';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

type Tab = 'overview' | 'analytics' | 'sessions' | 'settings';

export function ParentDashboard() {
  const { 
    setCurrentScreen, 
    sessions, 
    childProfile, 
    gameSettings, 
    setGameSettings,
    isParentAuthenticated,
  } = useApp();
  
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showPinVerify, setShowPinVerify] = useState(!isParentAuthenticated);

  const handlePinVerified = () => {
    setShowPinVerify(false);
  };

  if (showPinVerify) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <PinVerification
          onVerified={handlePinVerified}
          onCancel={() => setCurrentScreen('main-dashboard')}
          action="access parent dashboard"
        />
      </div>
    );
  }

  // Calculate analytics
  const emotionSessions = sessions.filter(s => s.gameType === 'emotion');
  const soundSessions = sessions.filter(s => s.gameType === 'sound');
  const directionSessions = sessions.filter(s => s.gameType === 'direction');

  const avgEmotionScore = emotionSessions.length > 0
    ? emotionSessions.reduce((acc, s) => acc + s.score, 0) / emotionSessions.length
    : 0;
  const avgSoundScore = soundSessions.length > 0
    ? soundSessions.reduce((acc, s) => acc + s.score, 0) / soundSessions.length
    : 0;
  const avgDirectionScore = directionSessions.length > 0
    ? directionSessions.reduce((acc, s) => acc + s.score, 0) / directionSessions.length
    : 0;

  // Calculate risk levels (AI-simulated)
  const getRiskLevel = (score: number, sessionCount: number): 'Low' | 'Medium' | 'High' => {
    if (sessionCount < 3) return 'Low'; // Not enough data
    if (score >= 75) return 'Low';
    if (score >= 50) return 'Medium';
    return 'High';
  };

  const nvldRisk = getRiskLevel(avgEmotionScore, emotionSessions.length);
  const apdRisk = getRiskLevel(avgSoundScore, soundSessions.length);
  const lpdRisk = getRiskLevel(avgDirectionScore, directionSessions.length);

  // Calculate ADHD observation patterns based on signal observations
  // IMPORTANT: This is observation-based, NOT a diagnosis
  const calculateADHDRisk = (): 'Low' | 'Medium' | 'High' => {
    // Extract signal patterns from sessions if available
    const allPatterns: any[] = [];
    sessions.forEach((session: any) => {
      if (session.signals?.patterns) {
        allPatterns.push(...session.signals.patterns);
      }
    });

    if (allPatterns.length === 0) return 'Low'; // No patterns observed

    // Count high-severity patterns
    const highSeverityCount = allPatterns.filter((p: any) => p.severity === 'high').length;
    const mediumSeverityCount = allPatterns.filter((p: any) => p.severity === 'medium').length;

    // Risk assessment based on pattern observations
    if (highSeverityCount >= 3) return 'High';
    if (highSeverityCount >= 2 || (highSeverityCount >= 1 && mediumSeverityCount >= 2)) return 'Medium';
    if (highSeverityCount >= 1 || mediumSeverityCount >= 2) return 'Medium';
    return 'Low';
  };

  const adhdRisk = calculateADHDRisk();

  // Generate trend data
  const trendData = sessions.slice(-7).map((session, index) => ({
    session: `S${index + 1}`,
    score: Math.round(session.score),
    avgResponseTime: Math.round(
      session.responseTime.reduce((a, b) => a + b, 0) / session.responseTime.length / 1000
    ),
  }));

  // Generate performance comparison data
  const radarData = [
    {
      category: 'NVLD',
      score: Math.round(avgEmotionScore),
      benchmark: 75,
    },
    {
      category: 'APD',
      score: Math.round(avgSoundScore),
      benchmark: 75,
    },
    {
      category: 'LPD',
      score: Math.round(avgDirectionScore),
      benchmark: 75,
    },
  ];

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'analytics' as Tab, label: 'Analytics', icon: <Brain className="w-5 h-5" /> },
    { id: 'sessions' as Tab, label: 'Sessions', icon: <Calendar className="w-5 h-5" /> },
    { id: 'settings' as Tab, label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setCurrentScreen('main-dashboard')}
              className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
              aria-label="Go back"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>
            <button
              onClick={() => {
                setShowPinVerify(true);
              }}
              className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
              aria-label="Logout"
            >
              <LogOut className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          <h1 className="text-3xl md:text-4xl text-gray-800 mb-2">Parent Dashboard</h1>
          <p className="text-gray-600">
            {childProfile?.name}'s Learning Analytics
          </p>
        </div>

        {/* Disclaimer banner */}
        <div className="mb-8 bg-orange-50 border-2 border-orange-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg text-orange-800 mb-2">Analytics-Only Disclaimer</h3>
              <p className="text-orange-700 text-sm mb-2">
                This application is for <strong>screening and analytics purposes only</strong>. 
                This is <strong>NOT a medical diagnostic tool</strong>. Results indicate patterns and risks, 
                not confirmed disorders.
              </p>
              <p className="text-orange-700 text-sm">
                Always consult with a qualified healthcare professional for proper diagnosis and treatment.
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 bg-white rounded-2xl shadow-lg p-2 flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-xl transition-all whitespace-nowrap
                ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
                }
              `}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'overview' && (
            <OverviewTab
              sessions={sessions}
              nvldRisk={nvldRisk}
              apdRisk={apdRisk}
              lpdRisk={lpdRisk}
              adhdRisk={adhdRisk}
              avgEmotionScore={avgEmotionScore}
              avgSoundScore={avgSoundScore}
              avgDirectionScore={avgDirectionScore}
            />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsTab
              trendData={trendData}
              radarData={radarData}
              sessions={sessions}
            />
          )}
          {activeTab === 'sessions' && (
            <SessionsTab sessions={sessions} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              gameSettings={gameSettings}
              setGameSettings={setGameSettings}
              childProfile={childProfile}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ 
  sessions, 
  nvldRisk, 
  apdRisk, 
  lpdRisk,
  adhdRisk,
  avgEmotionScore,
  avgSoundScore,
  avgDirectionScore,
}: any) {
  const riskColors = {
    Low: { bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-700', icon: 'bg-green-500' },
    Medium: { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', icon: 'bg-yellow-500' },
    High: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', icon: 'bg-red-500' },
  };

  const riskAssessments = [
    { 
      name: 'NVLD', 
      fullName: 'Non-Verbal Learning Disorder',
      risk: nvldRisk, 
      score: Math.round(avgEmotionScore),
      sessions: sessions.filter((s: any) => s.gameType === 'emotion').length,
      icon: '😊',
    },
    { 
      name: 'APD', 
      fullName: 'Auditory Processing Disorder',
      risk: apdRisk, 
      score: Math.round(avgSoundScore),
      sessions: sessions.filter((s: any) => s.gameType === 'sound').length,
      icon: '🎧',
    },
    { 
      name: 'LPD', 
      fullName: 'Language Processing Disorder',
      risk: lpdRisk, 
      score: Math.round(avgDirectionScore),
      sessions: sessions.filter((s: any) => s.gameType === 'direction').length,
      icon: '🧭',
    },
    { 
      name: 'Attention Patterns', 
      fullName: 'Attention-Related Response Patterns',
      risk: adhdRisk, 
      score: 0, // Not based on score
      sessions: sessions.length, // Based on all sessions
      icon: '🧠',
      isObservation: true, // Flag to indicate this is observation-based, not diagnosis
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Total Sessions</p>
              <p className="text-3xl text-gray-800">{sessions.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Avg Performance</p>
              <p className="text-3xl text-gray-800">
                {sessions.length > 0
                  ? Math.round(sessions.reduce((acc: number, s: any) => acc + s.score, 0) / sessions.length)
                  : 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-600 text-sm">This Week</p>
              <p className="text-3xl text-gray-800">
                {sessions.filter((s: any) => {
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return new Date(s.timestamp) > weekAgo;
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Risk assessments */}
      <div>
        <h2 className="text-2xl mb-4 text-gray-800 flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-600" />
          AI Risk Assessment
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {riskAssessments.map((assessment) => {
            const colors = riskColors[assessment.risk];
            return (
              <motion.div
                key={assessment.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${colors.bg} border-2 ${colors.border} rounded-2xl p-6`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-4xl">{assessment.icon}</div>
                  <div className={`px-4 py-2 ${colors.icon} text-white rounded-full text-sm`}>
                    {assessment.risk} Risk
                  </div>
                </div>
                <h3 className="text-xl mb-1 text-gray-800">{assessment.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{assessment.fullName}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Avg Score:</span>
                    <span className={colors.text}>{assessment.score}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Sessions:</span>
                    <span className={colors.text}>{assessment.sessions}</span>
                  </div>
                </div>
                {assessment.sessions < 3 && (
                  <p className="mt-4 text-xs text-gray-500 italic">
                    More sessions needed for accurate assessment
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
        <h3 className="text-xl mb-4 text-blue-800 flex items-center gap-2">
          <Brain className="w-6 h-6" />
          AI Recommendations
        </h3>
        <div className="space-y-3 text-blue-700">
          {nvldRisk === 'High' && (
            <p className="flex items-start gap-2">
              <span className="text-xl flex-shrink-0">•</span>
              <span>Consider consulting a specialist for NVLD evaluation - emotion recognition scores indicate potential difficulty</span>
            </p>
          )}
          {apdRisk === 'High' && (
            <p className="flex items-start gap-2">
              <span className="text-xl flex-shrink-0">•</span>
              <span>Auditory processing scores suggest professional hearing/processing assessment may be beneficial</span>
            </p>
          )}
          {lpdRisk === 'High' && (
            <p className="flex items-start gap-2">
              <span className="text-xl flex-shrink-0">•</span>
              <span>Language processing patterns may benefit from educational psychologist consultation</span>
            </p>
          )}
          {nvldRisk === 'Low' && apdRisk === 'Low' && lpdRisk === 'Low' && (
            <p className="flex items-start gap-2">
              <span className="text-xl flex-shrink-0">✓</span>
              <span>Performance across all areas is within expected ranges. Continue regular sessions to monitor development.</span>
            </p>
          )}
          <p className="flex items-start gap-2 mt-4 pt-4 border-t border-blue-200">
            <span className="text-xl flex-shrink-0">👨‍⚕️</span>
            <span><strong>Remember:</strong> Only qualified professionals can provide medical diagnoses. Use this data as a conversation starter with your healthcare provider.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// Analytics Tab Component
function AnalyticsTab({ trendData, radarData, sessions }: any) {
  return (
    <div className="space-y-6">
      {/* Progress trend */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-purple-600" />
          Performance Trend
        </h2>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="session" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} name="Score %" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">No session data yet. Complete some games to see trends!</p>
        )}
      </div>

      {/* Radar chart */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-purple-600" />
          Performance Comparison
        </h2>
        {sessions.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="category" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar name="Your Child" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
              <Radar name="Benchmark" dataKey="benchmark" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">Complete sessions to see performance comparison</p>
        )}
      </div>

      {/* Response time analysis */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <Clock className="w-6 h-6 text-purple-600" />
          Response Time Trend
        </h2>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="session" />
              <YAxis label={{ value: 'Seconds', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="avgResponseTime" fill="#ec4899" name="Avg Response Time (s)" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">No response time data available</p>
        )}
      </div>
    </div>
  );
}

// Sessions Tab Component
function SessionsTab({ sessions }: any) {
  const gameNames: Record<string, string> = {
    emotion: 'Emotion Game',
    sound: 'Sound Focus Game',
    direction: 'Direction Game',
  };

  const gameEmojis: Record<string, string> = {
    emotion: '😊',
    sound: '🎧',
    direction: '🧭',
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl text-gray-800 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-purple-600" />
          Session History
        </h2>
      </div>
      <div className="overflow-x-auto">
        {sessions.length > 0 ? (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-gray-600">Date & Time</th>
                <th className="px-6 py-4 text-left text-sm text-gray-600">Game</th>
                <th className="px-6 py-4 text-left text-sm text-gray-600">Score</th>
                <th className="px-6 py-4 text-left text-sm text-gray-600">Correct/Total</th>
                <th className="px-6 py-4 text-left text-sm text-gray-600">Avg Response</th>
              </tr>
            </thead>
            <tbody>
              {[...sessions].reverse().map((session: any, index: number) => (
                <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {new Date(session.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{gameEmojis[session.gameType]}</span>
                      <span>{gameNames[session.gameType]}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full ${
                      session.score >= 75 
                        ? 'bg-green-100 text-green-700'
                        : session.score >= 50
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {Math.round(session.score)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {session.correctAnswers} / {session.totalQuestions}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {(session.responseTime.reduce((a: number, b: number) => a + b, 0) / session.responseTime.length / 1000).toFixed(1)}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No sessions recorded yet</p>
            <p className="text-sm mt-2">Sessions will appear here after your child completes games</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Settings Tab Component
function SettingsTab({ gameSettings, setGameSettings, childProfile }: any) {
  return (
    <div className="space-y-6">
      {/* Child profile */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <User className="w-6 h-6 text-purple-600" />
          Child Profile
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Name</label>
            <p className="text-lg text-gray-800">{childProfile?.name}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Age</label>
            <p className="text-lg text-gray-800">{childProfile?.age} years</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Accessibility Mode</label>
            <p className="text-lg text-gray-800 capitalize">{childProfile?.accessibilityMode}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Language</label>
            <p className="text-lg text-gray-800">{childProfile?.language}</p>
          </div>
        </div>
      </div>

      {/* Game settings */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <Settings className="w-6 h-6 text-purple-600" />
          Game Controls
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-gray-800 mb-1">NVLD - Emotion Game</p>
              <p className="text-sm text-gray-600">Non-Verbal Learning Disorder screening</p>
            </div>
            <label className="relative inline-block w-14 h-8">
              <input
                type="checkbox"
                checked={gameSettings.nvldEnabled}
                onChange={(e) => setGameSettings({ ...gameSettings, nvldEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition peer-checked:bg-purple-500">
                <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-gray-800 mb-1">APD - Sound Game</p>
              <p className="text-sm text-gray-600">Auditory Processing Disorder screening</p>
            </div>
            <label className="relative inline-block w-14 h-8">
              <input
                type="checkbox"
                checked={gameSettings.apdEnabled}
                onChange={(e) => setGameSettings({ ...gameSettings, apdEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition peer-checked:bg-purple-500">
                <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-gray-800 mb-1">LPD - Direction Game</p>
              <p className="text-sm text-gray-600">Language Processing Disorder screening</p>
            </div>
            <label className="relative inline-block w-14 h-8">
              <input
                type="checkbox"
                checked={gameSettings.lpdEnabled}
                onChange={(e) => setGameSettings({ ...gameSettings, lpdEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition peer-checked:bg-purple-500">
                <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6"></span>
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Session limits */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl mb-6 text-gray-800 flex items-center gap-2">
          <Clock className="w-6 h-6 text-purple-600" />
          Session Limits
        </h2>
        <div className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">
              Daily Session Limit: {gameSettings.dailySessionLimit}
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={gameSettings.dailySessionLimit}
              onChange={(e) => setGameSettings({ ...gameSettings, dailySessionLimit: parseInt(e.target.value) })}
              className="w-full h-3 bg-purple-200 rounded-full appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>1</span>
              <span>5</span>
              <span>10</span>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Session Duration: {gameSettings.sessionDuration} minutes
            </label>
            <input
              type="range"
              min="5"
              max="30"
              step="5"
              value={gameSettings.sessionDuration}
              onChange={(e) => setGameSettings({ ...gameSettings, sessionDuration: parseInt(e.target.value) })}
              className="w-full h-3 bg-purple-200 rounded-full appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>5</span>
              <span>15</span>
              <span>30</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
