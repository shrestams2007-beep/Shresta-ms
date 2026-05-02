import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { User, Reminder } from '../types';
import { Upload, History, Share2, ToggleLeft, ToggleRight, User as UserIcon, Droplets, Info, Bell, Plus, Trash2, Bot, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HealthuChat from '../components/HealthuChat';

export default function PatientDashboard({ user, onUpdate }: { user: User, onUpdate: (user: User) => void }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [newReminder, setNewReminder] = useState('');

  const toggleSharing = async () => {
    setLoading(true);
    const newSharingState = !user.sharingEnabled;
    try {
      const response = await fetch('/api/users/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, data: { sharingEnabled: newSharingState } }),
      });
      const data = await response.json();
      if (data.success) {
        onUpdate(data.user);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim()) return;

    const reminder: Reminder = {
      id: Math.random().toString(36).substr(2, 9),
      text: newReminder,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      completed: false,
    };

    const updatedReminders = [...(user.reminders || []), reminder];
    const response = await fetch('/api/users/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, reminders: updatedReminders }),
    });
    const data = await response.json();
    if (data.success) {
      onUpdate(data.user);
      setNewReminder('');
    }
  };

  const deleteReminder = async (id: string) => {
    const updatedReminders = user.reminders?.filter(r => r.id !== id) || [];
    const response = await fetch('/api/users/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, reminders: updatedReminders }),
    });
    const data = await response.json();
    if (data.success) {
      onUpdate(data.user);
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-lg mx-auto">
      {/* Premium Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-blue-500/5 border border-gray-50 flex items-center justify-between"
      >
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 shadow-inner">
            <UserIcon size={32} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">{user.name}</h2>
            <div className="flex items-center text-xs font-bold text-gray-400 mt-0.5 space-x-2">
              <span className="flex items-center">
                <Droplets size={12} className="mr-1 text-red-500" /> {user.bloodGroup}
              </span>
              <span>•</span>
              <span className="bg-blue-50 text-blue-600 px-2 rounded-full">{user.age} Yrs</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsChatOpen(true)}
          className="relative p-4 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white shadow-lg shadow-blue-200 active:scale-90 transition-all overflow-hidden group"
        >
          <Bot size={24} className="relative z-10" />
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
        </button>
      </motion.div>

      {/* Main Feature Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* QR Access Card */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-2 bg-gradient-to-br from-indigo-600 via-blue-600 to-blue-500 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-200 overflow-hidden relative"
        >
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-white p-4 rounded-3xl mb-4 shadow-2xl transform hover:scale-105 transition-transform cursor-pointer">
              <QRCodeSVG value={`${window.location.origin}/doctor/patient/${user.id}`} size={140} />
            </div>
            <h3 className="text-xl font-bold tracking-tight">Quick Access Card</h3>
            <p className="text-blue-100/80 text-xs mt-1 font-medium">Auto-generated clinical portal key</p>
          </div>
          <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
        </motion.div>

        <button
          onClick={() => navigate('/patient/upload')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group border-b-4 border-b-blue-600"
        >
          <div className="bg-blue-50 p-4 rounded-2xl mb-3 text-blue-600 group-hover:scale-110 transition-transform">
            <Upload size={28} />
          </div>
          <span className="font-black text-xs text-gray-900 uppercase tracking-widest">Upload Data</span>
        </button>

        <button
          onClick={() => navigate('/patient/timeline')}
          className="flex flex-col items-center justify-center p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-95 group border-b-4 border-b-indigo-600"
        >
          <div className="bg-indigo-50 p-4 rounded-2xl mb-3 text-indigo-600 group-hover:scale-110 transition-transform">
            <History size={28} />
          </div>
          <span className="font-black text-xs text-gray-900 uppercase tracking-widest">History</span>
        </button>
      </div>

      {/* Reminders / Tasks */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Bell size={24} className="text-blue-600" />
            <h3 className="text-lg font-black text-gray-900">Health Reminders</h3>
          </div>
          <span className="bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full">
            {user.reminders?.length || 0} Pending
          </span>
        </div>

        <form onSubmit={addReminder} className="flex space-x-2 mb-6">
          <input
            type="text"
            value={newReminder}
            onChange={(e) => setNewReminder(e.target.value)}
            placeholder="E.g. Drink water, Take BP medicine"
            className="flex-1 bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
          <button type="submit" className="p-3 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200">
            <Plus size={20} />
          </button>
        </form>

        <div className="space-y-3">
          {user.reminders?.length === 0 && (
            <p className="text-center py-4 text-xs text-gray-400 font-medium italic">No active reminders. Stay healthy!</p>
          )}
          {user.reminders?.map((reminder) => (
            <div key={reminder.id} className="group flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-blue-100">
              <div className="flex items-center space-x-3">
                <CheckCircle2 size={20} className="text-blue-600" />
                <div>
                  <p className="text-sm font-bold text-gray-900">{reminder.text}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{reminder.time}</p>
                </div>
              </div>
              <button 
                onClick={() => deleteReminder(reminder.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Sharing Toggle Card */}
      <motion.div
        className="bg-blue-50 rounded-3xl p-6 flex items-center justify-between border border-blue-100"
      >
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-2xl ${user.sharingEnabled ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            <Share2 size={20} />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900">Dr. Visibility</p>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">Access is {user.sharingEnabled ? 'Active' : 'Private'}</p>
          </div>
        </div>
        <button onClick={toggleSharing} className={user.sharingEnabled ? 'text-blue-600' : 'text-gray-300'}>
          {user.sharingEnabled ? <ToggleRight size={44} /> : <ToggleLeft size={44} />}
        </button>
      </motion.div>

      {/* AI Assistant Banner */}
      <div 
        onClick={() => setIsChatOpen(true)}
        className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-[1px] rounded-3xl shadow-xl shadow-blue-200 cursor-pointer group active:scale-95 transition-all"
      >
        <div className="bg-white rounded-[1.4rem] p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-50 p-2 rounded-xl">
              <Sparkles className="text-blue-600 animate-pulse" size={20} />
            </div>
            <div>
              <p className="font-black text-gray-900 text-sm tracking-tight">Introducing Healthu AI</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Medical Intelligence on go</p>
            </div>
          </div>
          <ChevronRight className="text-blue-600 group-hover:translate-x-1 transition-transform" size={20} />
        </div>
      </div>

      <HealthuChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
