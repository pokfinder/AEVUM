"""Read-only pixel inference for explicitly approved AEVUM portraits."""
import hashlib
import io
from pathlib import Path

MODEL = "HuggingFaceTB/SmolVLM-500M-Instruct"
ALLOWED = "intelligence/portraits/ada.jpg"

def inspect_portrait(root: Path, relative: str):
    if relative != ALLOWED:
        raise ValueError("Unapproved portrait path")
    from PIL import Image
    import torch
    from transformers import AutoProcessor, AutoModelForImageTextToText
    data = (root / relative).read_bytes()
    if len(data) > 2_000_000:
        raise ValueError("Portrait exceeds byte limit")
    with Image.open(io.BytesIO(data)) as source:
        if source.width * source.height > 4_000_000:
            raise ValueError("Portrait exceeds pixel limit")
        picture = source.convert("RGB")
    processor = AutoProcessor.from_pretrained(MODEL, trust_remote_code=False, use_fast=False)
    model = AutoModelForImageTextToText.from_pretrained(
        MODEL, trust_remote_code=False, torch_dtype=torch.float32,
        attn_implementation="eager").eval()
    messages = [{"role": "user", "content": [
        {"type": "image"},
        {"type": "text", "text": "Describe only what is visibly present in this image: the person, clothes, pose, objects, surroundings, and any legible text. If uncertain, say so. Do not infer identity or intentions."}
    ]}]
    prompt = processor.apply_chat_template(messages, add_generation_prompt=True)
    inputs = processor(text=prompt, images=[picture], return_tensors="pt")
    with torch.inference_mode():
        output = model.generate(**inputs, max_new_tokens=120, do_sample=False)
    observation = processor.batch_decode(
        output[:, inputs["input_ids"].shape[1]:], skip_special_tokens=True)[0].strip()
    if not observation or len(observation) > 4000:
        raise RuntimeError("Invalid visual observation")
    return {"mode": "pixel-inference", "model": MODEL,
            "model_revision": getattr(model.config, "_commit_hash", None),
            "image_path": relative, "image_sha256": hashlib.sha256(data).hexdigest(),
            "width": picture.width, "height": picture.height, "observation": observation}
