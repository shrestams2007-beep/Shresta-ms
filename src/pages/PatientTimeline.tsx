import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, FileText, ExternalLink, Calendar, Filter, Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MedicalRecord, User } from '../types';

export default function PatientTimeline({ user }: { user: User }) {
  const navigate = useNavigate();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'prescription' | 'report'>('all');

  useEffect(() => {
    fetch(`/api/records/patient/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setRecords(data);
        setLoading(false);
      });
  }, [user.id]);

  const filteredRecords = records.filter(r => filter === 'all' || r.type === filter);

  return (
    <div className="max-w-2xl mx-auto py-6 pb-20">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-500 hover:text-gray-900"
        >
          <ChevronLeft size={20} />
          <span className="font-medium ml-1">Back</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Medical Timeline</h1>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="flex p-1 bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
        {['all', 'prescription', 'report'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all capitalize ${
              filter === f ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500'
            }`}
          >
            {f}s
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center py-20">
          <Loader2 className="animate-spin text-blue-600 h-10 w-10" />
          <p className="text-gray-500 mt-4 font-medium">Fetching history...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="bg-gray-50 inline-block p-4 rounded-full mb-4">
            <FileText className="text-gray-300" size={40} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No records found</h3>
          <p className="text-gray-500 max-w-[240px] mx-auto mt-2 text-sm">
            You haven't uploaded any {filter === 'all' ? 'medical records' : filter + 's'} yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRecords.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white rounded-3xl p-5 border border-gray-100 shadow-sm hover:border-blue-200 transition-all flex items-center justify-between"
            >
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                  <FileText size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 truncate max-w-[160px] sm:max-w-xs">{record.fileName}</h4>
                  <div className="flex items-center text-xs text-gray-500 mt-1 capitalize">
                    <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${record.type === 'prescription' ? 'bg-blue-500' : 'bg-purple-500'}`}></span>
                    {record.type} • {new Date(record.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>
              <a
                href={record.fileURL}
                target="_blank"
                download={record.fileName}
                className="p-3 bg-gray-50 rounded-2xl text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm active:scale-90"
              >
                <ExternalLink size={20} />
              </a>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
