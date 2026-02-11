import React, { useState } from 'react';
import axios from 'axios';

export default function GeminiOrderForm({ userId, env = 'live', onOrderPlaced }) {
  const [symbol, setSymbol] = useState('btcusd');
  const [side, setSide] = useState('buy');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState('exchange limit');
  const [closePosition, setClosePosition] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      setError('Amount must be a positive number');
      return;
    }

    if (type === 'exchange limit' && (!price || isNaN(price) || parseFloat(price) <= 0)) {
      setError('Price must be a positive number for limit orders');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('/api/gemini/order', {
        userId,
        env,
        symbol,
        side,
        amount,
        price,
        type,
        closePosition,
      });

      if (res.data.success) {
        setSuccessMsg('Order placed successfully');
        setAmount('');
        setPrice('');
        if (onOrderPlaced) onOrderPlaced(res.data.order);
      } else {
        setError(res.data.error || 'Failed to place order');
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="gemini-order-form p-4 border rounded max-w-md">
      <h2 className="text-lg font-semibold mb-2">Place Gemini Order</h2>

      {error && <p className="text-red-600 mb-2">{error}</p>}
      {successMsg && <p className="text-green-600 mb-2">{successMsg}</p>}

      <div className="mb-2">
        <label>Symbol</label>
        <select value={symbol} onChange={e => setSymbol(e.target.value)} className="w-full border px-2 py-1">
          <option value="btcusd">BTC/USD</option>
          <option value="ethusd">ETH/USD</option>
          <option value="solusd">SOL/USD</option>
          {/* Add more symbols as needed */}
        </select>
      </div>

      <div className="mb-2">
        <label>Side</label>
        <select value={side} onChange={e => setSide(e.target.value)} className="w-full border px-2 py-1">
          <option value="buy">Buy</option>
          <option value="sell">Sell</option>
        </select>
      </div>

      <div className="mb-2">
        <label>Amount</label>
        <input
          type="number"
          step="any"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="w-full border px-2 py-1"
          placeholder="Amount to buy/sell"
        />
      </div>

      <div className="mb-2">
        <label>Order Type</label>
        <select value={type} onChange={e => setType(e.target.value)} className="w-full border px-2 py-1">
          <option value="exchange limit">Limit</option>
          <option value="market buy">Market Buy</option>
          <option value="market sell">Market Sell</option>
        </select>
      </div>

      {type === 'exchange limit' && (
        <div className="mb-2">
          <label>Price</label>
          <input
            type="number"
            step="any"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="w-full border px-2 py-1"
            placeholder="Price per unit"
          />
        </div>
      )}

      <div className="mb-4">
        <label>
          <input
            type="checkbox"
            checked={closePosition}
            onChange={e => setClosePosition(e.target.checked)}
          />{' '}
          Close existing position
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        {loading ? 'Placing order...' : 'Place Order'}
      </button>
    </form>
  );
}