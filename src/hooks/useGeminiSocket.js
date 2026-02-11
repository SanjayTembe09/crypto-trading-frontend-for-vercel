// frontend/hooks/useGeminiSocket.js
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const BACKEND_WS_URL = process.env.REACT_APP_BACKEND_WS_URL || 'http://localhost:3002';

// module-level singleton socket so multiple components share the same connection
let socket;

function getSocket() {
  if (!socket) {
    socket = io(BACKEND_WS_URL, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}

/**
 * useGeminiSocket(userId, handlers)
 * handlers: { onPositionOpened, onPositionClosed, onMarketTrades, onModelsUpdate, onCryptoUpdate }
 */
export default function useGeminiSocket(userId, handlers = {}) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!userId) return;

    const sock = getSocket();

    function onConnect() {
      // join the user room on connect
      sock.emit('join_user_room', userId);
    }

    // register basic connection handlers
    sock.on('connect', onConnect);

    // register the event handlers passed by caller (safe referencing via handlersRef)
    if (handlersRef.current.onPositionOpened) {
      sock.on('position_opened', handlersRef.current.onPositionOpened);
    }
    if (handlersRef.current.onPositionClosed) {
      sock.on('position_closed', handlersRef.current.onPositionClosed);
    }
    if (handlersRef.current.onMarketTrades) {
      sock.on('gemini_market_trades', handlersRef.current.onMarketTrades);
    }
    if (handlersRef.current.onModelsUpdate) {
      sock.on('models_update', handlersRef.current.onModelsUpdate);
    }
    if (handlersRef.current.onCryptoUpdate) {
      sock.on('crypto_update', handlersRef.current.onCryptoUpdate);
    }

    return () => {
      // cleanup listeners we attached (use the same function refs)
      sock.off('connect', onConnect);

      if (handlersRef.current.onPositionOpened) {
        sock.off('position_opened', handlersRef.current.onPositionOpened);
      }
      if (handlersRef.current.onPositionClosed) {
        sock.off('position_closed', handlersRef.current.onPositionClosed);
      }
      if (handlersRef.current.onMarketTrades) {
        sock.off('gemini_market_trades', handlersRef.current.onMarketTrades);
      }
      if (handlersRef.current.onModelsUpdate) {
        sock.off('models_update', handlersRef.current.onModelsUpdate);
      }
      if (handlersRef.current.onCryptoUpdate) {
        sock.off('crypto_update', handlersRef.current.onCryptoUpdate);
      }

      // DO NOT call socket.disconnect() here unless you want to drop the global socket
      // sock.disconnect();
    };
  }, [userId]);
}