import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader';
import BrandLogo from '../../components/BrandLogo';

export default function VerifyIdCardPage() {
  const { token } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/id-cards/verify/${token}`)
      .then((res) => setResult(res.data))
      .catch((err) => setResult({ verified: false, message: err.response?.data?.message || 'Verification failed.' }))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-brand-purple/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-card p-8 text-center">
        <div className="flex justify-center mb-6"><BrandLogo /></div>
        {loading ? <Loader label="Verifying student ID token..." /> : result?.verified ? (
          <div>
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <FiCheckCircle className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-display font-bold text-emerald-600">Verified Student ID</h1>
            <p className="text-xs text-slate-500 mt-1">Card #{result.cardNumber}</p>
            <div className="mt-6 text-left space-y-2.5 bg-slate-50 dark:bg-navy-800/80 p-4 rounded-2xl text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Name</span><strong>{result.student?.fullName}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Roll No</span><strong className="font-mono">{result.student?.rollNumber}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Department</span><strong>{result.student?.departmentCode}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Academic Year</span><strong>{result.academicYear}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Valid Until</span><strong>{formatDate(result.validUntil)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><strong className="text-emerald-600">{result.student?.status}</strong></div>
            </div>
          </div>
        ) : (
          <div>
            <div className="w-16 h-16 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <FiXCircle className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-display font-bold text-rose-600">ID Not Verified</h1>
            <p className="text-sm text-slate-500 mt-2">{result?.message || 'This QR verification code is invalid or expired.'}</p>
          </div>
        )}
        <Link to="/" className="btn-primary mt-6 w-full">Return to Campus Website</Link>
      </div>
    </div>
  );
}
