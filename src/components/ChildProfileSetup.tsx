import { motion } from 'motion/react';
import { User, Cake, Languages, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { useApp, AccessibilityMode } from '../context/AppContext';
import { useState } from 'react';

export function ChildProfileSetup() {
  const { setCurrentScreen, setChildProfile, accessibilityMode, setAccessibilityMode } = useApp();
  const [name, setName] = useState('');
  const [age, setAge] = useState(7);
  const [language, setLanguage] = useState('English');
  const [selectedMode, setSelectedMode] = useState<AccessibilityMode>(accessibilityMode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    setChildProfile({
      name,
      age,
      accessibilityMode: selectedMode,
      language,
    });
    
    setAccessibilityMode(selectedMode);
    setCurrentScreen('disclaimer');
  };

  const accessibilityOptions = [
    { id: 'normal' as AccessibilityMode, label: 'Normal', icon: <Eye className="w-6 h-6" /> },
    { id: 'blind' as AccessibilityMode, label: 'Blind', icon: <EyeOff className="w-6 h-6" /> },
    { id: 'deaf' as AccessibilityMode, label: 'Deaf', icon: <VolumeX className="w-6 h-6" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">👶</div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            Tell Us About Your Child
          </h1>
          <p className="text-gray-600">
            Help us personalize their learning experience
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-6 md:p-8 space-y-6">
          {/* Name */}
          <div>
            <label htmlFor="name" className="flex items-center gap-2 text-lg mb-2 text-gray-700">
              <User className="w-5 h-5" />
              Child's Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl text-lg focus:border-purple-500 focus:outline-none transition-colors"
              placeholder="Enter name"
            />
          </div>

          {/* Age slider */}
          <div>
            <label htmlFor="age" className="flex items-center gap-2 text-lg mb-2 text-gray-700">
              <Cake className="w-5 h-5" />
              Age: {age} years
            </label>
            <div className="relative">
              <input
                id="age"
                type="range"
                min="5"
                max="9"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value))}
                className="w-full h-3 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full appearance-none cursor-pointer accent-purple-500"
                style={{
                  background: `linear-gradient(to right, rgb(168 85 247) 0%, rgb(168 85 247) ${((age - 5) / 4) * 100}%, rgb(243 232 255) ${((age - 5) / 4) * 100}%, rgb(243 232 255) 100%)`
                }}
              />
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>5</span>
                <span>6</span>
                <span>7</span>
                <span>8</span>
                <span>9</span>
              </div>
            </div>
          </div>

          {/* Accessibility mode */}
          <div>
            <label className="flex items-center gap-2 text-lg mb-3 text-gray-700">
              <Eye className="w-5 h-5" />
              Accessibility Needs
            </label>
            <div className="grid grid-cols-3 gap-3">
              {accessibilityOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedMode(option.id)}
                  className={`
                    p-4 rounded-2xl transition-all flex flex-col items-center gap-2
                    ${selectedMode === option.id
                      ? 'bg-purple-500 text-white ring-4 ring-purple-200 shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {option.icon}
                  <span className="text-sm">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label htmlFor="language" className="flex items-center gap-2 text-lg mb-2 text-gray-700">
              <Languages className="w-5 h-5" />
              Preferred Language
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl text-lg focus:border-purple-500 focus:outline-none transition-colors bg-white"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Mandarin">Mandarin</option>
            </select>
          </div>

          {/* Submit button */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            Continue →
          </motion.button>
        </form>

        {/* Info card */}
        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 text-sm text-blue-700">
          <p className="flex items-start gap-2">
            <span className="text-xl">ℹ️</span>
            <span>You can change these settings anytime from the parent dashboard</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
