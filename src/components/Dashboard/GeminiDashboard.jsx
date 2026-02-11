// frontend/components/GeminiDashboard.jsx
import React, { useState, useCallback } from 'react';
import useGeminiSocket from '../hooks/useGeminiSocket';
import GeminiBalances from './GeminiBalances';
import GeminiCredentials from './GeminiCredentials';
import GeminiOrderForm from './GeminiOrderForm';

export default function GeminiDashboard({ userId }) {
  const [positions, setPositions] = useState([]);
  const [marketTrades, setMarketTrades] = useState([]);

  const handlePositionOpened = useCallback((pos) => {
    setPositions(prev => [pos, ...prev]);
    console.log('position opened', pos);
  }, []);

  const handlePositionClosed = useCallback((closed) => {
    setPositions(prev => prev.filter(p => !(p.modelId === closed.model_id && p.symbol === closed.symbol)));
    console.log('position closed', closed);
  }, []);

  const handleMarketTrades = useCallback(({ symbol, trades }) => {
    setMarketTrades(trades);
  }, []);

  useGeminiSocket(userId, {
    onPositionOpened: handlePositionOpened,
    onPositionClosed: handlePositionClosed,
    onMarketTrades: handleMarketTrades,
  });

  return (
    <div>
      <h2>Gemini Dashboard</h2>

      <GeminiCredentials userId={userId} />

      <GeminiBalances userId={userId} />

      <GeminiOrderForm userId={userId} />

      <section>
        <h3>Open positions</h3>
        <pre>{JSON.stringify(positions, null, 2)}</pre>
      </section>

      <section>
        <h3>Market trades (latest)</h3>
        <pre>{JSON.stringify(marketTrades.slice(0, 10), null, 2)}</pre>
      </section>
    </div>
  );
}