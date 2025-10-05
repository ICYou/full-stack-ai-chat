import ChatPage from "@/pages/chat/Chat.tsx";

export default function App() {

    return (
        <ChatPage/>
    )
}
//
//
// import { useEffect, useMemo, useRef, useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { cn } from "@/lib/utils";
//
// // --- Types
//  type Role = "user" | "assistant" | "system";
//  type WsMsg =
//   | { type: "hello"; message: string }
//   | { type: "assistant_start" }
//   | { type: "assistant_chunk"; delta: string }
//   | { type: "assistant_end" }
//   | { type: "error"; message: string };
//
//  type ChatMessage = {
//   id: string;
//   role: Role;
//   content: string;
//   streaming?: boolean;
//  };
//
// // --- Utilities
// function socketUrl(path = "/ws/chat/") {
//   const proto = window.location.protocol === "https:" ? "wss" : "ws";
//   return `${proto}://localhost:8000${path}`;
// }
//
// function uuid() {
//   return Math.random().toString(36).slice(2) + Date.now().toString(36);
// }
//
// // Message bubble
// function MessageBubble({ msg }: { msg: ChatMessage }) {
//   const isUser = msg.role === "user";
//   return (
//     <div
//       className={cn(
//         "flex w-full",
//         isUser ? "justify-end" : "justify-start"
//       )}
//     >
//       <div
//         className={cn(
//           "max-w-[78%] rounded-2xl px-4 py-2 shadow-sm",
//           isUser ? "bg-primary text-primary-foreground" : "bg-secondary"
//         )}
//       >
//         {!isUser && (
//           <div className="text-xs text-muted-foreground mb-1">Assistant</div>
//         )}
//         <div className={cn("whitespace-pre-wrap leading-relaxed")}>{msg.content}</div>
//         {msg.streaming && !isUser && (
//           <span className="ml-1 inline-block animate-pulse">▍</span>
//         )}
//       </div>
//     </div>
//   );
// }
//
// // Composer
// function Composer({
//   disabled,
//   onSend,
// }: {
//   disabled?: boolean;
//   onSend: (text: string) => void;
// }) {
//   const [text, setText] = useState("");
//   const inputRef = useRef<HTMLInputElement | null>(null);
//
//   function submit() {
//     const v = text.trim();
//     if (!v || disabled) return;
//     onSend(v);
//     setText("");
//     inputRef.current?.focus();
//   }
//
//   return (
//     <div className="flex gap-2 items-center">
//       <Input
//         ref={inputRef}
//         placeholder="Say something…"
//         value={text}
//         onChange={(e) => setText(e.target.value)}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" && !e.shiftKey) {
//             e.preventDefault();
//             submit();
//           }
//         }}
//         disabled={disabled}
//       />
//       <Button onClick={submit} disabled={disabled || !text.trim()} >
//         Send
//       </Button>
//     </div>
//   );
// }
//
// // Sidebar placeholder
// function Sidebar() {
//   return (
//     <Card className="h-full">
//       <CardHeader>
//         <CardTitle>Sidebar</CardTitle>
//       </CardHeader>
//       <CardContent>
//         <div className="text-sm text-muted-foreground">
//           Put chats, settings, or model switcher here.
//         </div>
//       </CardContent>
//     </Card>
//   );
// }
//
// export default function App() {
//   const [messages, setMessages] = useState<ChatMessage[]>([]);
//   const [status, setStatus] = useState<"connecting" | "open" | "closed">(
//     "connecting"
//   );
//   const wsRef = useRef<WebSocket | null>(null);
//
//   const endRef = useRef<HTMLDivElement | null>(null);
//   useEffect(() => {
//     endRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages.length]);
//
//   // Open WebSocket once
//   useEffect(() => {
//     const ws = new WebSocket(socketUrl());
//     wsRef.current = ws;
//
//     ws.onopen = () => {
//       setStatus("open");
//     };
//     ws.onclose = () => {
//       setStatus("closed");
//     };
//     ws.onerror = () => {
//       // keep minimal error handling
//     };
//
//     ws.onmessage = (ev) => {
//       let data: WsMsg;
//       try {
//         data = JSON.parse(ev.data);
//       } catch (e) {
//         return;
//       }
//
//       if (data.type === "assistant_start") {
//         setMessages((prev) => [
//           ...prev,
//           {
//             id: uuid(),
//             role: "assistant",
//             content: "", // we'll stream into this
//             streaming: true,
//           },
//         ]);
//       } else if (data.type === "assistant_chunk") {
//         setMessages((prev) => {
//           if (prev.length === 0) return prev;
//           const next = prev.slice();
//           // find last assistant that's streaming
//           for (let i = next.length - 1; i >= 0; i--) {
//             if (next[i].role === "assistant" && next[i].streaming) {
//               next[i] = {
//                 ...next[i],
//                 content: next[i].content + data.delta,
//               };
//               break;
//             }
//           }
//           return next;
//         });
//       } else if (data.type === "assistant_end") {
//         setMessages((prev) => {
//           if (prev.length === 0) return prev;
//           const next = prev.slice();
//           for (let i = next.length - 1; i >= 0; i--) {
//             if (next[i].role === "assistant" && next[i].streaming) {
//               next[i] = { ...next[i], streaming: false };
//               break;
//             }
//           }
//           return next;
//         });
//       } else if (data.type === "error") {
//         // append a system message
//         setMessages((prev) => [
//           ...prev,
//           {
//             id: uuid(),
//             role: "system",
//             content: `Error: ${data.message}`,
//           },
//         ]);
//       }
//     };
//
//     return () => {
//       ws.close();
//     };
//   }, []);
//
//   const canSend = status === "open";
//
//   const sendMessage = useMemo(
//     () =>
//       (text: string) => {
//         // Add user message locally
//         setMessages((prev) => [
//           ...prev,
//           { id: uuid(), role: "user", content: text },
//         ]);
//         // Send to server
//         wsRef.current?.send(
//           JSON.stringify({ type: "user_message", text })
//         );
//       },
//     []
//   );
//
//   return (
//     <div className="h-dvh w-screen p-4 bg-primary">
//       <div className="grid grid-cols-12 gap-4 h-full min-h-0">
//         <div className="col-span-3 min-w-[240px]">
//           <Sidebar />
//         </div>
//
//         <div className="col-span-9 flex flex-col min-h-0">
//           <Card className="flex-1 flex min-h-0 overflow-hidden">
//             <div className="flex flex-1 flex-col min-h-0">
//               <CardHeader className="border-b">
//                 <div className="flex items-center justify-between">
//                   <CardTitle>GPT WebSocket Chat</CardTitle>
//                   <div
//                     className={cn(
//                       "text-xs",
//                       status === "open" && "text-green-600",
//                       status === "connecting" && "text-amber-600",
//                       status === "closed" && "text-red-600"
//                     )}
//                   >
//                     {status === "open" && "Connected"}
//                     {status === "connecting" && "Connecting…"}
//                     {status === "closed" && "Disconnected"}
//                   </div>
//                 </div>
//               </CardHeader>
//
//               <CardContent className="flex-1 min-h-0 p-0 overflow-hidden">
//                 <ScrollArea className="h-full p-4 overflow-y-auto">
//                   <div className="flex flex-col gap-3">
//                     {messages.map((m) => (
//                       <MessageBubble key={m.id} msg={m} />
//                     ))}
//                     <div ref={endRef} />
//                   </div>
//                 </ScrollArea>
//               </CardContent>
//
//               <div className="p-4 border-t">
//                 <Composer disabled={!canSend} onSend={sendMessage} />
//                 {!canSend && (
//                   <div className="mt-2 text-xs text-muted-foreground">
//                     WebSocket not connected.
//                   </div>
//                 )}
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }
