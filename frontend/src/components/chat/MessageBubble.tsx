import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";

export function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";
  return (
    <div className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-4 py-2 shadow-sm",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        {!isUser && <div className="text-xs text-muted-foreground mb-1">Assistant</div>}
        <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
        {msg.streaming && !isUser && <span className="ml-1 inline-block animate-pulse">▍</span>}
      </div>
    </div>
  );
}