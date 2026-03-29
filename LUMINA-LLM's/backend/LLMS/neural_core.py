# LLMS/neural_core.py

import os
import requests
import base64  # <-- Import base64 for image encoding
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# --- Configuration ---
MODEL_BACKEND = os.getenv("AI_BACKEND", "llava")
# ⭐️ Use the /api/chat endpoint for multimodal support
OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434/api/chat")
OLLAMA_MODEL_NAME = os.getenv("OLLAMA_MODEL", "llava:latest") # Use a specific version or 'latest'

# --- Core Call to Ollama (Now with Image Support) ---
def _call_llava(prompt: str, image_path: str = None) -> str:
    """
    Calls the Ollama /api/chat endpoint, supporting both text and image prompts.
    """
    messages = [
        {
            "role": "user",
            "content": prompt,
            "images": []  # Default to no images
        }
    ]

    # If an image path is provided, encode the image and add it to the message
    if image_path:
        try:
            with open(image_path, "rb") as image_file:
                encoded_image = base64.b64encode(image_file.read()).decode('utf-8')
            messages[0]["images"].append(encoded_image)
        except FileNotFoundError:
            return "Error: The specified image file was not found."
        except Exception as e:
            return f"Error encoding image: {e}"

    # The payload for the /api/chat endpoint
    payload = {
        "model": OLLAMA_MODEL_NAME,
        "messages": messages,
        "stream": False
    }

    try:
        # Use a longer timeout for models that might take time to respond
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=120)
        response.raise_for_status()
        
        # The response from /api/chat is different
        data = response.json()
        # The actual content is inside a 'message' object
        return data.get('message', {}).get('content', "⚠️ No content in response from LLaVA.").strip()
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Error calling Ollama Chat API: {e}")
        return "Sorry, I encountered an error connecting to the AI model."

# --- Placeholder for Gemini ---
def _call_gemini(prompt: str, image_path: str = None) -> str:
    raise NotImplementedError("Gemini backend is not yet implemented.")

# --- Dispatcher (No changes needed here) ---
def run_core(prompt: str, image_path: str = None) -> str:
    print(f"🧠 Running Neural Core with backend: {MODEL_BACKEND}")

    if MODEL_BACKEND == "llava":
        return _call_llava(prompt, image_path)
    elif MODEL_BACKEND == "gemini":
        return _call_gemini(prompt, image_path)
    else:
        raise ValueError(f"Unsupported model backend: '{MODEL_BACKEND}'")
