import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, User as UserIcon, QrCode, ArrowRight, Activity, Users, ShieldCheck, Camera, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import { User } from '../types';

export default function DoctorDashboard({ user }: { user: User }) {
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [showScanner, setShowScanner] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const handleScan = (result: any) => {
    if (result && result.length > 0) {
      const text = result[0].rawValue;
      // In our app, the QR is the full URL or just the ID. Handle both.
      const id = text.includes('/') ? text.split('/').pop() : text;
      if (id) {
        setShowScanner(false);
        navigate(`/doctor/patient/${id}`);
      }
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto py-4 px-2">
      {/* Doctor Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 relative overflow-hidden"
      >
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Dr. {user.name}</h2>
            <div className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full inline-block mt-1">
              {user.degree}
            </div>
            <div className="flex items-center text-gray-400 text-[10px] font-black uppercase tracking-widest mt-6">
              <ShieldCheck className="h-3 w-3 mr-1 text-green-500" />
              Verified Expert
            </div>
          </div>
          <div className="bg-blue-50 p-6 rounded-[2rem] shadow-inner">
            <Activity className="h-10 w-10 text-blue-600" />
          </div>
        </div>
        <div className="absolute -right-12 -top-12 w-40 h-40 bg-blue-50 rounded-full opacity-50 blur-3xl"></div>
      </motion.div>

      {/* Main Action: Patient Access */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-blue-500/5 transition-all space-y-8"
      >
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="bg-blue-600 p-6 rounded-3xl mb-6 shadow-xl shadow-blue-200">
              <QrCode className="text-white h-10 w-10" />
            </div>
            <div className="absolute -right-2 -top-2 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
          </div>
          <h1 className="text-3xl font-black text-gray-900 text-center tracking-tighter leading-none">Vault Access</h1>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">Clinical Portal Terminal</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => setShowScanner(true)}
            className="flex items-center justify-center space-x-4 py-8 bg-gray-900 text-white rounded-[2rem] hover:bg-black transition-all active:scale-[0.98] group overflow-hidden relative shadow-xl shadow-gray-200"
          >
            <Camera className="h-8 w-8 text-blue-400 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <span className="block font-black text-lg leading-none">Scan Patient QR</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Instant record retrieval</span>
            </div>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <QrCode size={80} />
            </div>
          </button>

          <div className="relative">
             <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
             <div className="relative flex justify-center text-xs uppercase font-black tracking-widest text-gray-300">
               <span className="bg-white px-4">OR USE HAND-ENTRY</span>
             </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative group">
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="PATIENT_ID"
                className="w-full px-6 py-6 bg-gray-50 border-2 border-transparent rounded-[2rem] focus:border-blue-600 focus:bg-white outline-none transition-all text-xl font-black tracking-widest uppercase placeholder:text-gray-200"
              />
            </div>
            <button
              type="submit"
              disabled={!patientId}
              className="w-full flex items-center justify-center py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-[2rem] shadow-xl shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50 group text-lg"
            >
              Access Vault
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </motion.div>

      {/* QR Scanner Modal */}
      <AnimatePresence>
        {showScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6"
          >
            <button 
              onClick={() => setShowScanner(false)}
              className="absolute top-6 right-6 p-4 bg-white/10 rounded-full text-white"
            >
              <X size={32} />
            </button>
            <div className="w-full max-w-sm rounded-[3rem] overflow-hidden border-4 border-blue-600 shadow-2xl shadow-blue-500/50">
              <Scanner
                onScan={handleScan}
                onError={(err) => console.error(err)}
                styles={{ container: { width: '100%', height: '100%' } }}
              />
            </div>
            <div className="mt-12 text-center text-white">
              <h2 className="text-2xl font-black tracking-tighter">Point at Patient QR</h2>
              <p className="text-blue-400 font-bold text-xs uppercase tracking-widest mt-2">MedVault Bio-Metric Scanner v0.1</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-center space-x-6 text-gray-400 font-black text-[10px] uppercase tracking-[0.2em] pt-4 opacity-50">
        <Users className="h-3 w-3" />
        <span>End-to-End Encrypted</span>
        <span>•</span>
        <span>HIPAA Compliant Protocol</span>
      </div>
    </div>
  );
}
