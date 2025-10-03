import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

# Pick ONE:
# MODEL_ID = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct"

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

_tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, use_fast=True)
_model = AutoModelForCausalLM.from_pretrained(MODEL_ID, dtype=torch.float32)
_model.to(DEVICE)
_model.eval()

def get_pipeline():
    return _tokenizer, _model, DEVICE