import torch
from decouple import config
from transformers import AutoTokenizer, AutoModelForCausalLM

MODEL_ID = config("HUGGINGFACE_MODEL_ID", default="gpt2")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

_tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, use_fast=True)
_model = AutoModelForCausalLM.from_pretrained(MODEL_ID, torch_dtype=torch.float32)
_model.to(DEVICE)
_model.eval()

def get_pipeline():
    return _tokenizer, _model, DEVICE