import { useEffect, useRef, useState, useCallback } from "react";
import type { MatchTick, Player } from "../types/viewer";

interface UseReplaySocketOptions {
  matchId: string;
  onTick?: (tick: MatchTick) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

interface ReplaySocketState {
  isConnected: boolean;
  currentTick: number;
  players: Player[];
  isPlaying: boolean;
}

export function useReplaySocket({
  matchId,
  onTick,
  onConnect,
  onDisconnect,
  onError,
}: UseReplaySocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, setState] = useState<ReplaySocketState>({
    isConnected: false,
    currentTick: 0,
    players: [],
    isPlaying: false,
  });

  const connect = useCallback(() => {
    // WebSocket URL from env or default to localhost
    const wsBase = import.meta.env.VITE_WS_URL || "ws://localhost:8082";
    const wsUrl = `${wsBase}/ws/replay/${matchId}`;

    try {
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        setState((prev) => ({ ...prev, isConnected: true }));
        onConnect?.();
      };

      wsRef.current.onclose = () => {
        setState((prev) => ({ ...prev, isConnected: false }));
        onDisconnect?.();
      };

      wsRef.current.onerror = (event) => {
        onError?.(event);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as MatchTick;
          setState((prev) => ({
            ...prev,
            currentTick: data.tick,
            players: data.players,
          }));
          onTick?.(data);
        } catch (e) {
          console.error("Failed to parse WebSocket message:", e);
        }
      };
    } catch (e) {
      console.error("WebSocket connection failed:", e);
    }
  }, [matchId, onTick, onConnect, onDisconnect, onError]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const sendCommand = useCallback((command: string, payload?: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ command, ...payload }));
    }
  }, []);

  // Control commands
  const play = useCallback(() => {
    sendCommand("play");
    setState((prev) => ({ ...prev, isPlaying: true }));
  }, [sendCommand]);

  const pause = useCallback(() => {
    sendCommand("pause");
    setState((prev) => ({ ...prev, isPlaying: false }));
  }, [sendCommand]);

  const seek = useCallback(
    (tick: number) => {
      sendCommand("seek", { tick });
    },
    [sendCommand]
  );

  const setSpeed = useCallback(
    (speed: number) => {
      sendCommand("speed", { speed });
    },
    [sendCommand]
  );

  // Auto-connect on mount
  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    play,
    pause,
    seek,
    setSpeed,
  };
}
