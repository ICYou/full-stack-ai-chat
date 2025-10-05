// src/components/chat/Sidebar.tsx
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { API_BASE_URL } from "@/constants.ts";

type ChatRow = {
  id: number;
  title: string | null;
  started_at: string;
};

type ChatMessage = {
  id: number;
  sender: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  chat: number;
};

type ChatDetail = {
  id: number;
  title: string | null;
  started_at: string;
  messages: ChatMessage[];
};

export function Sidebar() {
  const [rows, setRows] = useState<ChatRow[]>([]);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [detail, setDetail] = useState<ChatDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  // 🔁 Poll chat list every 3 seconds
  useEffect(() => {
    let cancelled = false;

    async function fetchChats() {
      try {
        const res = await fetch(`${API_BASE_URL}/chats/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: ChatRow[] = await res.json();
        if (!cancelled) {
          setRows(data);
          setError(null);
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Failed to load chats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    setLoading(true);
    fetchChats(); // initial fetch
    const interval = setInterval(fetchChats, 3000); // poll every 3s

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const filtered = useMemo(() => {
    const n = query.trim().toLowerCase();
    if (!n) return rows;
    return rows.filter((r) =>
      `${r.title ?? ""} ${r.started_at}`.toLowerCase().includes(n)
    );
  }, [rows, query]);

  async function openTranscript(chatId: number) {
    setActiveChatId(chatId);
    setDialogOpen(true);
    setDetail(null);
    setDetailError(null);
    try {
      setDetailLoading(true);
      const res = await fetch(`${API_BASE_URL}/chats/${chatId}/`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: ChatDetail = await res.json();
      setDetail(data);
    } catch (e: any) {
      setDetailError(e?.message ?? "Failed to load chat");
    } finally {
      setDetailLoading(false);
    }
  }

  function renderPlainTranscript(d: ChatDetail | null) {
    if (!d) return "";
    if (!d.messages?.length) return "(No messages)";
    // Plain, readable transcript
    return d.messages
      .map(
        (m) =>
          `[${new Date(m.timestamp).toLocaleString()}] ${m.sender.toUpperCase()}: ${m.content}`
      )
      .join("\n\n");
  }

  return (
    <>
      <Card className="h-full bg-[rgba(255,255,255,0.8)]">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Conversations</span>
            <span className="text-sm text-muted-foreground">{rows.length}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 h-[calc(100%-4rem)] min-h-0 p-4 pt-0">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
          />

          <div className="min-h-0 flex-1 overflow-auto">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading…</div>
            ) : error ? (
              <div className="text-sm text-red-600">Error: {error}</div>
            ) : filtered.length === 0 ? (
              <div className="text-sm text-muted-foreground">No conversations.</div>
            ) : (
              <ul className="space-y-1">
                {filtered
                  .sort((a, b) => (a.started_at < b.started_at ? 1 : -1))
                  .map((c) => (
                    <li key={c.id}>
                      <Button
                        variant="ghost"
                        className="w-full justify-between"
                        onClick={() => openTranscript(c.id)}
                      >
                        <span className="truncate max-w-[70%]">
                          {c.title ?? `Chat #${c.id}`}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(c.started_at).toLocaleString()}
                        </span>
                      </Button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Super simple text-only transcript */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {detail?.title ?? (activeChatId ? `Chat #${activeChatId}` : "Transcript")}
            </DialogTitle>
            <DialogDescription className="truncate">
              {detail
                ? `Started ${new Date(detail.started_at).toLocaleString()}`
                : detailLoading
                ? "Loading…"
                : detailError ?? ""}
            </DialogDescription>
          </DialogHeader>

          <pre className="whitespace-pre-wrap text-sm leading-relaxed max-h-[60vh] overflow-auto p-3 rounded-md bg-muted">
            {detailLoading
              ? "Loading…"
              : detailError
              ? `Error: ${detailError}`
              : renderPlainTranscript(detail)}
          </pre>
        </DialogContent>
      </Dialog>
    </>
  );
}