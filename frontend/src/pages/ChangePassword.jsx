import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthApi } from '../lib/api.js';

export default function ChangePassword() {
  const { token } = useAuth();
  const [current_password, setCurrent] = useState('');
  const [new_password, setNew] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      await AuthApi.changePassword(token, { current_password, new_password });
      setMessage('Password updated');
      setCurrent(''); setNew('');
    } catch (e) {
      setError(e.message || 'Failed to update password');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Change Password</h2>
        {message && <div className="mb-3 text-green-600">{message}</div>}
        {error && <div className="mb-3 text-red-600">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <input type="password" placeholder="Current password" value={current_password} onChange={(e)=>setCurrent(e.target.value)} required className="w-full px-4 py-2 border rounded-lg" />
          <input type="password" placeholder="New password" value={new_password} onChange={(e)=>setNew(e.target.value)} required className="w-full px-4 py-2 border rounded-lg" />
          <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">Update</button>
        </form>
      </div>
    </div>
  );
}


