"use client";

import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

type LivePayload = {
  metric: string;
  value: number;
  ts: string; // Instant ISO
};

export function useLiveTemperature(aquariumId: string) {
  const [liveValue, setLiveValue] = useState<number | null>(null);
  const [lastTs, setLastTs] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);

  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
    if (!wsUrl) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 2000,
      onConnect: () => {
        setConnected(true);
        const topic = `/topic/aquarium/${aquariumId}/temperature`;

        client.subscribe(topic, (message) => {
          try {
            const payload: LivePayload = JSON.parse(message.body);
            if (payload.metric === "temperature") {
              setLiveValue(payload.value);
              setLastTs(Date.parse(payload.ts));
            }
          } catch {
          }
        });
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      try {
        client.deactivate();
      } catch {}
      clientRef.current = null;
      setConnected(false);
    };
  }, [aquariumId]);

  return { liveValue, lastTs, connected };
}
