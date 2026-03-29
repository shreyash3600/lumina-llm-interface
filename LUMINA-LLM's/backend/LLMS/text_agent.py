from .neural_core import run_core

class TextUnderstandingAgent:
    """
    Agent responsible for general text processing, summarization, and answering questions.
    """
    def understand_text(self, user_input: str) -> str:
        # This agent creates a prompt suitable for a helpful assistant.
        prompt = f"""You are a helpful AI assistant. Your role is to provide clear, concise, and helpful answers to the user's query.

User Query: "{user_input}"
"""
        try:
            return run_core(prompt=prompt)
        except Exception as e:
            return f"Error in text understanding: {e}"
