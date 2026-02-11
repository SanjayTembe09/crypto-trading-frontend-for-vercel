import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function GeminiCredentials({ userId }) {
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [env, setEnv] = useState('live');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check if user has saved credentials
  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    axios.get(`/api/gemini/credentials/status?userId=${userId}`)
      .then(res => {
        if (res.data.hasCredentials) {
          setStatus(`Connected (${res.data.env || 'live'})`);
        } else {
          setStatus('Not connected');
        }
        setLoading(false);
      })
      .catch(() => {
        setStatus('Error checking status');
        setLoading(false);
      });
  }, [userId]);

  const saveCredentials = async () => {
    setError(null);
    if (!apiKey || !apiSecret) {
      setError('API Key and Secret are required');
      return;
    }
    setLoading(true);
    try {
      await axios.post('/api/gemini/credentials', { userId, apiKey, apiSecret, env });
      setStatus(`Connected (${env})`);
      setApiKey('');
      setApiSecret('');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to save credentials');
    } finally {
      setLoading(false);
    }
  };

  const deleteCredentials = async () => {
    if (!window.confirm('Are you sure you want to disconnect Gemini?')) return;
    setLoading(true);
    setError(null);
    try {
      await axios.delete('/api/gemini/credentials', { data: { userId } });
      setStatus('Not connected');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to delete credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gemini-credentials p-4 border rounded max-w-md">
      <h2 className="text-lg font-semibold mb-2">Gemini API Credentials</h2>
      <p>Status: <strong>{loading ? 'Loading...' : status}</strong></p>
      {error && <p className="text-red-600">{error}</p>}

      <div className="mb-2">
        <label className="block mb-1">API Key</label>
        <input
          type="text"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          className="w-full border px-2 py-1"
          placeholder="Enter Gemini API Key"
          disabled={loading}
        />
      </div>

      <div className="mb-2">
        <label className="block mb-1">API Secret</label>
        <input
          type="password"
          value={apiSecret}
          onChange={e => setApiSecret(e.target.value)}
          className="w-full border px-2 py-1"
          placeholder="Enter Gemini API Secret"
          disabled={loading}
        />
      </div>

      <div className="mb-4">
        <label className="block mb-1">Environment</label>
        <select
          value={env}
          onChange={e => setEnv(e.target.value)}
          disabled={loading}
          className="w-full border px-2 py-1"
        >
          <option value="live">Live</option>
          <option value="sandbox">Sandbox</option>
        </select>
      </div>

      <button
        onClick={saveCredentials}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded mr-2"
      >
        Save Credentials
      </button>

      <button
        onClick={deleteCredentials}
        disabled={loading}
        className="bg-red-600 text-white px-4 py-2 rounded"
      >
        Disconnect
      </button>
    </div>
  );
}