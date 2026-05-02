import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, User as UserIcon, Lock, ShieldAlert, FileText, ExternalLink, Loader2, Droplets, MapPin, Calendar } from 'lucide-react';
import { User, MedicalRecord } from '../types';

export default function DoctorPatientView({ user: doctor }: { user: User }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<User | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await fetch(`/api/users/${id}`);
        if (!pRes.ok) throw new Error('Patient not found');
        const pData = await pRes.json();
        setPatient(pData);

        if (pData.sharingEnabled) {
          const rRes = await fetch(`/api/records/patient/${id}`);
          const rData = await rRes.json();
          setRecords(rData);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <Loader2 className="animate-spin text-blue-600 h-12 w-12 mb-4" />
      <p className="text-gray-500 font-bold">Verifying Credentials...</p>
    </div>
  );

  if (error || !patient) return (
    <div className="max-w-md mx-auto text-center py-20 px-4">
      <div className="bg-red-50 p-6 rounded-full inline-block mb-6">
        <ShieldAlert className="text-red-600 h-12 w-12" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Patient Not Found</h2>
      <p className="text-gray-500 mb-8">The Patient ID provided is invalid or doesn't exist in our system.</p>
      <button
        onClick={() => navigate('/doctor/dashboard')}
        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl"
      >
        Return to Dashboard
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 mb-6 font-medium">
        <ChevronLeft size={20} /> Back
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 mb-6"
      >
        <div className="flex items-center space-x-6 mb-8">
          <div className="bg-blue-600 p-6 rounded-3xl shadow-xl shadow-blue-200">
            <UserIcon className="text-white h-10 w-10" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900">{patient.name}</h1>
            <p className="text-gray-500 font-medium">Patient ID: <span className="text-blue-600 font-bold">{patient.id}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-2xl">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Age</p>
            <p className="text-lg font-black text-gray-800">{patient.age} Yrs</p>
          </div>
          <div className="bg-red-50 p-4 rounded-2xl">
            <p className="text-xs text-red-400 font-bold uppercase tracking-widest mb-1">Blood</p>
            <p className="text-lg font-black text-red-800">{patient.bloodGroup}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-2xl col-span-2 sm:col-span-1">
            <p className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-1">Gender</p>
            <p className="text-lg font-black text-blue-800">{patient.gender}</p>
          </div>
        </div>

        <div className="mt-6 flex items-start space-x-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
          <MapPin size={20} className="text-gray-400 mt-1" />
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Address</p>
            <p className="text-sm font-medium text-gray-700 leading-relaxed">{patient.address}</p>
          </div>
        </div>
      </motion.div>

      <h3 className="text-xl font-bold text-gray-900 mb-4 px-2">Medical Timeline</h3>

      <AnimatePresence mode="wait">
        {!patient.sharingEnabled ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-100/50 rounded-[2.5rem] p-12 text-center border-2 border-dashed border-gray-200"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-6 shadow-sm">
              <Lock className="text-gray-400" size={32} />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-500 max-w-xs mx-auto">
              This patient has currently disabled data sharing. Please ask them to toggle sharing ON in their dashboard.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {records.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-gray-100">
                <p className="text-gray-400 font-medium italic">No medical records uploaded yet.</p>
              </div>
            ) : (
              records.map((record) => (
                <div key={record.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{record.fileName}</h4>
                      <div className="flex items-center text-xs text-gray-500 mt-1 uppercase font-black tracking-widest">
                        {record.type} • {new Date(record.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <a
                    href={record.fileURL}
                    className="p-3 bg-gray-50 rounded-2xl text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm active:scale-95"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={20} />
                  </a>
                </div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
