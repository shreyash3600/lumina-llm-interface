from .neural_core import run_core

class DecisionAgent:
    """
    Agent responsible for routing user intent or making a specific decision.
    Its output is typically structured and concise.
    """
    def choose_action(self, user_input: str, choices: list) -> str:
        valid_choices = ", ".join(choices)
        prompt = f"""You are a routing agent. Your job is to determine the user's intent based on their request.
Choose exactly one of the following actions: [{valid_choices}]. Do not add any other words or punctuation.

User Request: "{user_input}"
"""
        try:
            return run_core(prompt=prompt).strip()
        except Exception as e:
            return f"Error in decision making: {e}"
