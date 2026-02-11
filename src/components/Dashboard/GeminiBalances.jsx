import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function GeminiBalances({ userId, env = 'live' }) {
  const [balances, setBalances] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBalances = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/gemini/balances', { userId, env });
      if (res.data.success) {
        setBalances(res.data.balance);
      } else {
        setError(res.data.error || 'Failed to fetch balances');
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to fetch balances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, [userId, env]);

  if (!userId) return <p>Please log in to view balances.</p>;

  if (loading) return <p>Loading balances...</p>;
  if (error) return <p className="text-red-600">Error: {error}</p>;
  if (!balances) return null;

  return (
    <div className="gemini-balances p-4 border rounded max-w-md">
      <h2 className="text-lg font-semibold mb-2">Gemini Balances</h2>
      <ul>
        <li>BTC: {balances.btc}</li>
        <li>ETH: {balances.eth}</li>
        <li>SOL: {balances.sol}</li>
        <li>USDC: {balances.usdc}</li>
        <li>Total USD Value: ${balances.totalUsd}</li>
        {balances.other.length > 0 && (
          <>
            <h3 className="mt-2 font-semibold">Other Currencies:</h3>
            <ul>
              {balances.other.map(({ currency, amount }) => (
                <li key={currency}>{currency}: {amount}</li>
              ))}
            </ul>
          </>
        )}
      </ul>
      <button
        onClick={fetchBalances}
        className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
      >
        Refresh Balances
      </button>
    </div>
  );
}