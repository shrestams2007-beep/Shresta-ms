import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import { User } from './types';

// Pages
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import PatientDashboard from './pages/PatientDashboard';
import PatientUpload from './pages/PatientUpload';
import PatientTimeline from './pages/PatientTimeline';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorPatientView from './pages/DoctorPatientView';

const Navbar = ({ user, onLogout }: { user: User | null, onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-100 fixed top-0 w-full z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center" onClick={() => navigate(user.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard')} role="button">
            <Shield className="h-8 w-8 text-blue-600" />
            <span className="ml-2 text-xl font-bold text-gray-900 tracking-tight">MedVault</span>
          </div>
          
          <div className="hidden sm:flex items-center space-x-4">
            <div className="flex items-center text-gray-500 mr-4">
              <UserIcon className="h-5 w-5 mr-1" />
              <span className="text-sm font-medium">{user.name || user.email}</span>
            </div>
            <button
              onClick={onLogout}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-colors"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </button>
          </div>

          <div className="flex sm:hidden items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 p-2">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="sm:hidden bg-white border-b border-gray-100 px-4 py-4 space-y-3"
          >
            <div className="flex items-center text-gray-900 font-medium px-2 py-1">
              <UserIcon className="h-5 w-5 mr-3 text-blue-600" />
              {user.name || user.email}
            </div>
            <button
              onClick={() => { setIsOpen(false); onLogout(); }}
              className="w-full flex items-center px-3 py-3 rounded-xl text-base font-medium text-white bg-blue-600 shadow-sm"
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('medvault_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('medvault_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('medvault_user');
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${user ? 'pt-24 pb-12' : ''}`}>
          <Routes>
            <Route path="/login" element={
              user ? <Navigate to={user.onboarded ? (user.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard') : '/onboarding'} /> : <Login onLogin={handleLogin} />
            } />
            
            <Route path="/onboarding" element={
              user ? (!user.onboarded ? <Onboarding user={user} onComplete={handleLogin} /> : <Navigate to={user.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} />) : <Navigate to="/login" />
            } />

            {/* Patient Routes */}
            <Route path="/patient/dashboard" element={
              user?.role === 'patient' ? <PatientDashboard user={user} onUpdate={handleLogin} /> : <Navigate to="/login" />
            } />
            <Route path="/patient/upload" element={
              user?.role === 'patient' ? <PatientUpload user={user} /> : <Navigate to="/login" />
            } />
            <Route path="/patient/timeline" element={
              user?.role === 'patient' ? <PatientTimeline user={user} /> : <Navigate to="/login" />
            } />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={
              user?.role === 'doctor' ? <DoctorDashboard user={user} /> : <Navigate to="/login" />
            } />
            <Route path="/doctor/patient/:id" element={
              user?.role === 'doctor' ? <DoctorPatientView user={user} /> : <Navigate to="/login" />
            } />

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
