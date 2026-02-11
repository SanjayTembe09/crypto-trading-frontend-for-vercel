import React, { useState } from 'react';

function GeminiLoginModal({ userId, onClose, onLogin, onLoginSuccess }) {
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!apiKey || !apiSecret) {
      setError('Both API Key and Secret are required');
      setLoading(false);
      return;
    }

    try {
      if (!onLogin) {
        throw new Error('Login handler not provided');
      }

      // Call the parent's onLogin function which handles saving credentials, fetching balances, etc.
      const result = await onLogin(apiKey, apiSecret);

      // Expect result to contain balances (you can adjust based on your actual onLogin return)
      if (result && result.balances) {
        onLoginSuccess(result);
      } else {
        // If no balances returned, just call success without balances
        onLoginSuccess({ balances: null });
      }

      onClose();
    } catch (err) {
      // Try to extract error message from axios error response if available
      const errorMessage = err.response?.data?.error || err.message || 'Failed to login';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Gemini API Credentials</h2>
        <form onSubmit={handleSubmit}>
          <label className="block mb-2 font-medium">API Key</label>
          <input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full p-2 border rounded mb-4"
            autoComplete="off"
          />
          <label className="block mb-2 font-medium">API Secret</label>
          <input
            type="password"
            value={apiSecret}
            onChange={(e) => setApiSecret(e.target.value)}
            className="w-full p-2 border rounded mb-4"
            autoComplete="off"
          />
          {error && <p className="text-red-600 mb-4">{error}</p>}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GeminiLoginModal;