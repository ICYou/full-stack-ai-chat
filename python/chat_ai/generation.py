import asyncio
from concurrent.futures import ThreadPoolExecutor
import torch
from transformers import TextIteratorStreamer
from .model import get_pipeline

_executor = ThreadPoolExecutor(max_workers=1)  # serialize model use; increase carefully

def _build_inputs(tokenizer, prompt, device):
    return tokenizer(prompt, return_tensors="pt").to(device)

def _generate_iter(prompt: str, max_new_tokens=120, temperature=0.8, top_p=0.95):
    tokenizer, model, device = get_pipeline()
    inputs = _build_inputs(tokenizer, prompt, device)
    streamer = TextIteratorStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)
    gen_kwargs = dict(
        **inputs,
        streamer=streamer,
        max_new_tokens=max_new_tokens,
        do_sample=True,
        temperature=temperature,
        top_p=top_p,
        eos_token_id=tokenizer.eos_token_id,
    )

    def _work():
        with torch.no_grad():
            model.generate(**gen_kwargs)

    # Start generation in background thread
    import threading
    t = threading.Thread(target=_work)
    t.start()
    for text in streamer:
        yield text
    t.join()

async def stream_generate(prompt: str, **kwargs):
    loop = asyncio.get_running_loop()
    # Bridge the synchronous iterator via executor to avoid blocking
    def run():
        for chunk in _generate_iter(prompt, **kwargs):
            yield chunk
    # Wrap the generator to be consumed async
    queue = asyncio.Queue()
    def producer():
        for chunk in run():
            asyncio.run_coroutine_threadsafe(queue.put(chunk), loop)
        asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    await loop.run_in_executor(_executor, producer)
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item
