import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit, Trophy, Bell, Palette, HelpCircle, ChevronRight, LogOut, X, Camera, Save,
  Moon, Sun, Smartphone, Volume2, Mail, MessageSquare
} from 'lucide-react';
import { useHabits } from '../context/HabitContext';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, achievements, updateUser, logout } = useHabits();

  const [activeModal, setActiveModal] = useState<'edit' | 'reminders' | 'theme' | 'help' | null>(null);

  // Edit State
  const [tempName, setTempName] = useState(user.name);
  const [tempAvatar, setTempAvatar] = useState(user.avatar);

  // Settings Mock State
  const [reminders, setReminders] = useState({
    push: true,
    email: false,
    haptics: true
  });
  const [selectedTheme, setSelectedTheme] = useState('Dark');

  const handleEditOpen = () => {
    setTempName(user.name);
    setTempAvatar(user.avatar);
    setActiveModal('edit');
  };

  const handleSave = () => {
    updateUser({ name: tempName, avatar: tempAvatar });
    setActiveModal(null);
  };

  const cycleAvatar = () => {
    // Generate a random ID for picsum to get a fresh image
    const randomId = Math.floor(Math.random() * 1000);
    setTempAvatar(`https://picsum.photos/id/${randomId}/300/300`);
  };

  const closeModal = () => setActiveModal(null);

  const unlockedCount = achievements.filter(a => !a.locked).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderModalContent = () => {
    switch (activeModal) {
      case 'edit':
        return (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Edit Profile</h2>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="relative group cursor-pointer" onClick={cycleAvatar}>
                <div className="w-24 h-24 rounded-full border-2 border-primary overflow-hidden">
                  <img src={tempAvatar} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera size={24} className="text-white drop-shadow-md opacity-80 group-hover:scale-110 transition-transform" />
                </div>
                <div className="absolute bottom-0 right-0 bg-primary text-background p-1.5 rounded-full border-2 border-[#162e1e]">
                  <Edit size={12} strokeWidth={3} />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">Tap to change avatar</p>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Display Name</label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              className="w-full py-3.5 bg-primary hover:bg-green-400 text-background font-bold rounded-xl shadow-glow transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Save size={18} />
              Save Changes
            </button>
          </>
        );

      case 'reminders':
        return (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Notifications</h2>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              {[
                { id: 'push', label: 'Push Notifications', desc: 'Daily reminders & streak alerts', icon: Bell },
                { id: 'email', label: 'Email Digest', desc: 'Weekly summary of your progress', icon: Mail },
                { id: 'haptics', label: 'Haptic Feedback', desc: 'Vibrate on completion', icon: Volume2 },
              ].map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-white/5 text-gray-400">
                      <item.icon size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={reminders[item.id as keyof typeof reminders]}
                      onChange={() => setReminders(p => ({ ...p, [item.id]: !p[item.id as keyof typeof reminders] }))}
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              ))}
            </div>
          </>
        );

      case 'theme':
        return (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">App Theme</h2>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { id: 'Dark', icon: Moon },
                { id: 'Light', icon: Sun },
                { id: 'System', icon: Smartphone }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTheme(t.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${selectedTheme === t.id
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <t.icon size={20} />
                    <span className="font-bold">{t.id} Mode</span>
                  </div>
                  {selectedTheme === t.id && <div className="w-4 h-4 rounded-full bg-primary shadow-glow"></div>}
                </button>
              ))}
            </div>
          </>
        );

      case 'help':
        return (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Help Center</h2>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-3">
              {[
                'How to track streaks?',
                'Exporting my data',
                'Privacy Policy',
                'Terms of Service'
              ].map((q, i) => (
                <button key={i} className="w-full flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5 text-left hover:bg-white/5 transition-colors">
                  <span className="font-medium text-sm text-gray-300">{q}</span>
                  <ChevronRight size={16} className="text-gray-500" />
                </button>
              ))}

              <div className="pt-4">
                <button className="w-full py-3 bg-white/10 rounded-xl font-bold text-sm hover:bg-white/20 transition-colors flex items-center justify-center gap-2">
                  <MessageSquare size={18} />
                  Contact Support
                </button>
              </div>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-white pb-32 relative">
      {/* Header */}
      <div className="flex items-center justify-between pt-12 px-6 pb-6">
        <h1 className="text-xl font-bold">Profile</h1>
        <button
          onClick={handleEditOpen}
          className="p-2 rounded-full hover:bg-surface transition-colors active:scale-95"
        >
          <Edit size={20} className="text-gray-400 hover:text-primary transition-colors" />
        </button>
      </div>

      {/* Profile Hero */}
      <div className="flex flex-col items-center pt-4 pb-8">
        <div className="relative mb-4 group">
          <div className="w-28 h-28 rounded-full border-4 border-surface p-1 relative overflow-hidden">
            <img src={user.avatar} alt="User" className="w-full h-full object-cover rounded-full" />
          </div>
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-surface rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-primary rounded-full shadow-glow"></div>
          </div>
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-1">{user.name}</h2>
        <div className="flex items-center gap-2 bg-surface/50 backdrop-blur-sm px-4 py-1.5 rounded-full border border-surface">
          <Trophy size={14} className="text-primary" />
          <span className="text-primary font-semibold text-sm">{user.totalHabitsCompleted.toLocaleString()} Habits Completed</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-6 mb-8">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-1">
            <span className="text-3xl font-bold text-white">{user.currentStreak}</span>
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Current Streak</span>
          </div>
          <div className="bg-surface p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-1">
            <span className="text-3xl font-bold text-white">{user.successRate}%</span>
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Success Rate</span>
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <div className="px-6 space-y-4">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider px-2">Settings</h3>
        <div className="bg-surface rounded-2xl overflow-hidden shadow-sm border border-white/5">
          {[
            {
              icon: Bell,
              label: 'Reminders & Notifications',
              action: () => setActiveModal('reminders')
            },
            {
              icon: Palette,
              label: 'Theme Settings',
              sub: selectedTheme,
              action: () => setActiveModal('theme')
            },
            {
              icon: Trophy,
              label: 'Achievements',
              sub: `${unlockedCount}/${achievements.length} Unlocked`,
              action: () => navigate('/trophies')
            },
            {
              icon: HelpCircle,
              label: 'Help Center',
              action: () => setActiveModal('help')
            },
          ].map((item, i) => (
            <button
              key={i}
              onClick={item.action}
              className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors group border-b border-white/5 last:border-0"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-background transition-colors duration-300">
                  <item.icon size={20} />
                </div>
                <span className="font-medium text-base">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {item.sub && <span className="text-xs text-gray-500">{item.sub}</span>}
                <ChevronRight size={20} className="text-gray-400" />
              </div>
            </button>
          ))}
        </div>

        <div className="pt-4 pb-8">
          <button
            onClick={handleLogout}
            className="w-full py-3.5 rounded-xl border border-red-500/30 text-red-500 font-semibold hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <LogOut size={18} />
            Log Out
          </button>
          <p className="text-center text-xs text-gray-500 mt-6">Version 2.4.0 (Build 108)</p>
        </div>
      </div>

      {/* Modal Overlay */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-[#162e1e] border border-primary/20 p-6 rounded-3xl shadow-2xl relative animate-in slide-in-from-bottom-10 duration-300">
            {renderModalContent()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;