import { useEffect, useMemo, useRef, useState } from "react";
import type { ChatMessage, WsMsg } from "@/types/chat.ts";

import {WS_CHAT_URL} from "@/constants.ts";


function uuid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function useChatWebSocket() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<"connecting" | "open" | "closed">("connecting");
  const wsRef = useRef<WebSocket | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const ws = new WebSocket(WS_CHAT_URL);
    wsRef.current = ws;

    ws.onopen = () => setStatus("open");
    ws.onclose = () => setStatus("closed");
    ws.onerror = () => {};

    ws.onmessage = (ev) => {
      let data: WsMsg;
      try {
        data = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (data.type === "assistant_start") {
        setMessages((prev) => [
          ...prev,
          { id: uuid(), role: "assistant", content: "", streaming: true },
        ]);
      } else if (data.type === "assistant_chunk") {
        setMessages((prev) => {
          if (!prev.length) return prev;
          const next = prev.slice();
          for (let i = next.length - 1; i >= 0; i--) {
            const m = next[i];
            if (m.role === "assistant" && m.streaming) {
              next[i] = { ...m, content: m.content + data.delta };
              break;
            }
          }
          return next;
        });
      } else if (data.type === "assistant_end") {
        setMessages((prev) => {
          if (!prev.length) return prev;
          const next = prev.slice();
          for (let i = next.length - 1; i >= 0; i--) {
            const m = next[i];
            if (m.role === "assistant" && m.streaming) {
              next[i] = { ...m, streaming: false };
              break;
            }
          }
          return next;
        });
      } else if (data.type === "error") {
        setMessages((prev) => [
          ...prev,
          { id: uuid(), role: "system", content: `Error: ${data.message}` },
        ]);
      }
    };

    return () => ws.close();
  }, []);

  const sendMessage = useMemo(
    () => (text: string) => {
      setMessages((prev) => [...prev, { id: uuid(), role: "user", content: text }]);
      wsRef.current?.send(JSON.stringify({ type: "user_message", text }));
    },
    []
  );

  const canSend = status === "open";
  return { messages, status, canSend, sendMessage, endRef };
}