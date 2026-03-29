# LLMS/llava_helper.py
import requests
import json
import base64

def encode_image(image_path: str) -> str:
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

def llava_generate(prompt: str, image_path: str = None) -> str:
    try:
        payload = {
            "model": "llava:7b-v1.6-mistral-q4_0",
            "prompt": prompt,
            "stream": True
        }

        if image_path:
            payload["images"] = [encode_image(image_path)]

        response = requests.post(
            "http://localhost:11434/api/generate",
            json=payload,
            stream=True,
            timeout=30
        )

        response.raise_for_status()

        full_output = ""
        for line in response.iter_lines():
            if line:
                try:
                    data = json.loads(line.decode("utf-8"))
                    if "response" in data:
                        full_output += data["response"]
                except json.JSONDecodeError as e:
                    print("⚠️ JSON decode error:", e)
                    print("Raw line:", line)

        return full_output.strip()

    except requests.exceptions.Timeout:
        return "❌ Error: Request timed out."
    except requests.exceptions.ConnectionError:
        return "❌ Error: Could not connect to Ollama at http://localhost:11434."
    except requests.exceptions.HTTPError as e:
        return f"❌ HTTP Error: {e.response.status_code} - {e.response.text}"
    except Exception as e:
        return f"❌ Unexpected error: {str(e)}"
