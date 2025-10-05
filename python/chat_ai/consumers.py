from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from .generation import stream_generate
from chat.models import ChatSession, Message

SYSTEM_PREFIX = "You are a concise assistant. Answer briefly and clearly.\n"

class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        await self.accept()
        await self.send_json({"type": "hello", "message": "Connected."})
        self.chat_id = None  # defer creation until first message

    # --- sync helpers (run in thread pool) ---
    def _create_chat(self) -> int:
        chat = ChatSession.objects.create()
        return chat.pk

    def _set_title_if_empty(self, chat_id: int, title: str) -> None:
        chat = ChatSession.objects.get(pk=chat_id)
        if not chat.title:
            chat.title = title[:30]
            chat.save(update_fields=["title"])

    def _create_user_message(self, chat_id: int, text: str) -> None:
        Message.objects.create(chat_id=chat_id, sender="user", content=text)

    def _create_assistant_message(self, chat_id: int, text: str) -> None:
        Message.objects.create(chat_id=chat_id, sender="assistant", content=text)
    # -----------------------------------------

    async def receive_json(self, content, **kwargs):
        if content.get("type") != "user_message":
            return

        user_text = (content.get("text") or "").strip()
        if not user_text:
            await self.send_json({"type": "error", "message": "Empty message"})
            return

        # Create chat on first user message
        if not self.chat_id:
            self.chat_id = await database_sync_to_async(self._create_chat)()

        # Set title on first message
        await database_sync_to_async(self._set_title_if_empty)(self.chat_id, user_text)

        # Persist user message
        await database_sync_to_async(self._create_user_message)(self.chat_id, user_text)

        prompt = f"{SYSTEM_PREFIX}User: {user_text}\nAssistant:"

        await self.send_json({"type": "assistant_start"})

        assistant_message = ""
        try:
            async for chunk in stream_generate(prompt, max_new_tokens=150, temperature=0.8):
                assistant_message += chunk
                await self.send_json({"type": "assistant_chunk", "delta": chunk})
        except Exception as e:
            await self.send_json({"type": "error", "message": str(e)})
            return

        await database_sync_to_async(self._create_assistant_message)(self.chat_id, assistant_message)
        await self.send_json({"type": "assistant_end"})

    async def disconnect(self, close_code):
        pass