import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthApi } from '../lib/api.js';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const requestCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await AuthApi.forgot({ email });
      setMessage('If that email exists, a code was sent.');
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to request code');
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await AuthApi.reset({ email, code, password });
      setMessage('Password reset successful. Redirecting to login...');
      setStep(3);
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      setError(err.message || 'Failed to reset password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Forgot Password</h2>
        {message && <div className="mb-3 text-green-600">{message}</div>}
        {error && <div className="mb-3 text-red-600">{error}</div>}

        {step === 1 && (
          <form onSubmit={requestCode} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg"
            />
            <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">
              Send Code
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={resetPassword} className="space-y-4">
            <input
              type="text"
              placeholder="7-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg"
            />
            <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">
              Reset Password
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-gray-700">You can now log in with your new password.</div>
        )}
      </div>
    </div>
  );
}


