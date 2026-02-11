import React, { useState } from 'react';

export default function GeminiInfo({ initialApiKey = '', initialApiSecret = '', balances = {}, onSave }) {
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [apiSecret, setApiSecret] = useState(initialApiSecret);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [error, setError] = useState(null);

  const handleSave = async () => {
    setError(null);
    setSaveMsg(null);

    if (!apiKey.trim() || !apiSecret.trim()) {
      setError('API Key and Secret are required');
      return;
    }

    setSaving(true);
    try {
      if (onSave) {
        await onSave({ apiKey: apiKey.trim(), apiSecret: apiSecret.trim() });
      }
      setSaveMsg('Credentials saved successfully');
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (e) {
      setError(e?.message || 'Failed to save credentials');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-md border border-gray-200 p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <span className="text-blue-600">💎</span> Gemini API Credentials
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
          {error}
        </div>
      )}
      {saveMsg && (
        <div className="mb-4 p-3 bg-green-50 border-l-4 border-green-500 text-green-700 text-sm rounded">
          {saveMsg}
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label htmlFor="apiKey" className="block text-sm font-semibold text-gray-700 mb-1">
            API Key
          </label>
          <input
            id="apiKey"
            type="text"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            disabled={saving}
            placeholder="Enter your Gemini API Key"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm"
          />
        </div>

        <div>
          <label htmlFor="apiSecret" className="block text-sm font-semibold text-gray-700 mb-1">
            API Secret
          </label>
          <input
            id="apiSecret"
            type="password"
            value={apiSecret}
            onChange={e => setApiSecret(e.target.value)}
            disabled={saving}
            placeholder="Enter your Gemini API Secret"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className={`w-full py-2 rounded-lg font-semibold text-white shadow-sm transition ${
            saving
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
          }`}
        >
          {saving ? 'Saving...' : 'Save Credentials'}
        </button>
      </div>

      <hr className="my-8 border-gray-200" />

      <h3 className="text-lg font-semibold mb-4 text-gray-700">Balances</h3>
      <div className="grid grid-cols-3 gap-4">
        {['btc', 'eth', 'sol'].map(symbol => (
          <div
            key={symbol}
            className="bg-gray-50 rounded-lg p-4 flex flex-col items-center shadow-sm border border-gray-100"
          >
            <div className="text-2xl font-bold text-gray-800 uppercase">{symbol}</div>
            <div className="mt-2 font-mono text-lg text-gray-900">
              {balances[symbol]?.toFixed(6) ?? '0.000000'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}