import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";
import {Composer, MessageBubble} from "@/components/chat";


export function ChatPanel({
  status,
  canSend,
  messages,
  onSend,
  endRef,
}: {
  status: "connecting" | "open" | "closed";
  canSend: boolean;
  messages: ChatMessage[];
  onSend: (text: string) => void;
  endRef:
    | React.RefObject<HTMLDivElement | null>
    | null;
}) {
  return (
    <Card className="flex-1 flex min-h-0 overflow-hidden bg-[rgba(255,255,255,0.8)]">
      <div className="flex flex-1 flex-col min-h-0">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>GPT WebSocket Chat</CardTitle>
            <div
              className={cn(
                "text-xs",
                status === "open" && "text-green-600",
                status === "connecting" && "text-amber-600",
                status === "closed" && "text-red-600"
              )}
            >
              {status === "open" && "Connected"}
              {status === "connecting" && "Connecting…"}
              {status === "closed" && "Disconnected"}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 min-h-0 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4 overflow-y-auto">
            <div className="flex flex-col gap-3">
              {messages.map((m) => (
                <MessageBubble key={m.id} msg={m} />
              ))}
                {endRef && (<div ref={endRef} />)}
            </div>
          </ScrollArea>
        </CardContent>

        <div className="p-4 border-t">
          <Composer disabled={!canSend} onSend={onSend} />
          {!canSend && (
            <div className="mt-2 text-xs text-muted-foreground">WebSocket not connected.</div>
          )}
        </div>
      </div>
    </Card>
  );
}