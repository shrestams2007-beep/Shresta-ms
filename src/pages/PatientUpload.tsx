import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, CheckCircle2, ChevronLeft, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';

export default function PatientUpload({ user }: { user: User }) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<'prescription' | 'report'>('report');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 2 * 1024 * 1024) {
        setError('File too large (max 2MB for demo)');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    try {
      const base64 = await toBase64(file);
      const response = await fetch('/api/records/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: user.id,
          fileName: file.name,
          fileData: base64,
          type: fileType,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/patient/timeline'), 2000);
      }
    } catch (err) {
      setError('Upload failed. Please try a smaller file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-500 mb-6 hover:text-gray-900 transition-colors"
      >
        <ChevronLeft size={20} />
        <span className="font-medium ml-1">Back</span>
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8"
      >
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Upload Medical Record</h1>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center py-12 text-center"
            >
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 size={48} className="text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Upload Successful!</h2>
              <p className="text-gray-500 mt-2">Your record has been securely added to your timeline.</p>
              <p className="text-blue-600 text-sm mt-4 font-medium animate-pulse">Redirecting to timeline...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleUpload} className="space-y-6">
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  file ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,.pdf"
                  className="hidden"
                />
                <div className={`p-4 rounded-2xl mb-4 ${file ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  <Upload size={32} />
                </div>
                {file ? (
                  <div className="text-center">
                    <p className="font-bold text-blue-600 truncate max-w-[240px]">{file.name}</p>
                    <p className="text-sm text-blue-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="font-bold text-gray-700">Click to upload file</p>
                    <p className="text-sm text-gray-400 mt-1">PNG, JPG, or PDF (Max 2MB)</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="flex items-center space-x-2 text-red-500 font-medium text-sm bg-red-50 p-3 rounded-xl border border-red-100">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Record Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFileType('prescription')}
                    className={`flex items-center justify-center py-3 rounded-2xl border-2 font-bold transition-all ${
                      fileType === 'prescription' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-500'
                    }`}
                  >
                    Prescription
                  </button>
                  <button
                    type="button"
                    onClick={() => setFileType('report')}
                    className={`flex items-center justify-center py-3 rounded-2xl border-2 font-bold transition-all ${
                      fileType === 'report' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-500'
                    }`}
                  >
                    Report
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!file || loading}
                className="w-full flex items-center justify-center py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle2 className="mr-2" />}
                Confirm Upload
              </button>
            </form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
