import React, { useState } from 'react';
import GeminiLoginModal from './GeminiLoginModal';

function GeminiLoginPanel({ userId, onLogin }) {
  const [showModal, setShowModal] = useState(false);
  const [balances, setBalances] = useState(null);

  // Called by GeminiLoginModal after successful login & fetching balances
  const handleLoginSuccess = (data) => {
    // data should contain balances and optionally transactions if you want
    if (data.balances) {
      setBalances(data.balances);
    }
    setShowModal(false);
  };

  return (
    <div className="flex items-center justify-between p-4 border rounded shadow-md max-w-xl">
      <div>
        <h3 className="text-lg font-semibold mb-2">Gemini Account</h3>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Get Gemini Details
        </button>
      </div>

      {balances && (
        <div className="ml-6 bg-gray-100 p-4 rounded shadow w-64">
          <h4 className="font-semibold mb-2">Balances</h4>
          <ul className="text-sm space-y-1">
            <li>BTC: {balances.btc ?? 0}</li>
            <li>ETH: {balances.eth ?? 0}</li>
            <li>USDC: {balances.usdc ?? 0}</li>
            <li>SOL: {balances.sol ?? 0}</li>
            <li>Total USD: ${balances.totalUsd ?? 0}</li>
            {balances.other && balances.other.length > 0 && (
              <>
                <li className="mt-2 font-semibold">Other:</li>
                {balances.other.map((item, idx) => (
                  <li key={idx}>
                    {item.currency}: {item.amount}
                  </li>
                ))}
              </>
            )}
          </ul>
        </div>
      )}

      {showModal && (
        <GeminiLoginModal
          userId={userId}
          onClose={() => setShowModal(false)}
          onLogin={onLogin}               // Pass onLogin prop down
          onLoginSuccess={handleLoginSuccess} // Called after successful login
        />
      )}
    </div>
  );
}

export default GeminiLoginPanel;