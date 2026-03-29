from .neural_core import run_core

class ImageUnderstandingAgent:
    """
    Agent responsible for analyzing and answering questions about an image.
    """
    def analyze_image(self, user_prompt: str, image_path: str) -> str:
        prompt = f"""You are an expert image analyst. Carefully examine the image provided and answer the user's question.

User Question: "{user_prompt}"
"""
        try:
            return run_core(prompt=prompt, image_path=image_path)
        except Exception as e:
            return f"Error in image analysis: {e}"
