from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .generation import stream_generate

SYSTEM_PREFIX = (
    "You are a concise assistant. Answer briefly and clearly.\n"
)

class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        await self.accept()
        await self.send_json({"type": "hello", "message": "Connected."})

    async def receive_json(self, content, **kwargs):
        # Expect: {"type":"user_message","text":"..."}
        if content.get("type") != "user_message":
            return
        user_text = content.get("text", "").strip()
        if not user_text:
            await self.send_json({"type": "error", "message": "Empty message"})
            return

        prompt = f"{SYSTEM_PREFIX}User: {user_text}\nAssistant:"
        await self.send_json({"type": "assistant_start"})

        # Stream tokens
        try:
            async for chunk in stream_generate(prompt, max_new_tokens=150, temperature=0.8):
                await self.send_json({"type": "assistant_chunk", "delta": chunk})
        except Exception as e:
            await self.send_json({"type": "error", "message": str(e)})
            return

        await self.send_json({"type": "assistant_end"})

    async def disconnect(self, close_code):
        pass