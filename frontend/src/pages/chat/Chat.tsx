import {useChatWebSocket} from "@/pages/chat/useChatWebSocket.ts";
import {Sidebar} from "@/pages/chat/Sidebar.tsx";
import {ChatPanel} from "@/pages/chat/ChatPanel.tsx";


export default function ChatPage() {
  const { messages, status, canSend, sendMessage, endRef } = useChatWebSocket();

  return (
    <div className="h-dvh w-screen p-4 bg-gradient-to-br from-primary to-secondary">
      <div className="grid grid-cols-12 gap-4 h-full min-h-0">
        <div className="col-span-3 min-w-[240px]">
          <Sidebar />
        </div>

        <div className="col-span-9 flex flex-col min-h-0">
          <ChatPanel
            status={status}
            canSend={canSend}
            messages={messages}
            onSend={sendMessage}
            endRef={endRef}
          />
        </div>
      </div>
    </div>
  );
}