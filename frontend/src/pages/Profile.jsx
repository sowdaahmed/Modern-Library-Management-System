import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthApi } from '../lib/api.js';

export default function Profile() {
  const { user, token } = useAuth();
  const [serverUser, setServerUser] = useState(user);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (token) {
          const res = await AuthApi.me(token);
          if (mounted) setServerUser(res.user);
        }
      } catch (e) {
        setError(e.message || 'Failed to load profile');
      }
    })();
    return () => { mounted = false; };
  }, [token]);

  if (!serverUser) return null;
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Profile</h2>
        {error && <div className="mb-3 text-red-600">{error}</div>}
        <div className="space-y-2 text-gray-800">
          <div><span className="font-semibold">Name:</span> {serverUser.name}</div>
          <div><span className="font-semibold">Email:</span> {serverUser.email}</div>
          <div><span className="font-semibold">Role:</span> {serverUser.role}</div>
        </div>
      </div>
    </div>
  );
}


