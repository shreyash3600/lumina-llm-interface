# main.py

import os
import shutil
from fastapi import FastAPI, Form, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

# Assume your agents are in a directory structure like LLMS/
from LLMS.decision_agent import DecisionAgent
from LLMS.text_agent import TextUnderstandingAgent
from LLMS.image_classifier import ImageUnderstandingAgent

# --- App Initialization ---
app = FastAPI(title="Lumina AI Core")

# --- CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Be more specific in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Agent and Directory Setup ---
UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

decision_agent = DecisionAgent()
text_agent = TextUnderstandingAgent()
image_agent = ImageUnderstandingAgent()


# --- API Endpoints ---
@app.get("/", summary="Check API Status")
def read_root():
    return {"status": "Lumina AI Core is running."}


@app.post("/process_query/", summary="Process any user query (text and/or image)")
async def process_query(
    prompt: str = Form(...),
    file: UploadFile = File(None)
):
    """
    This is the primary endpoint for all user interactions.
    It internally uses a decision agent to route the request.

    - **prompt**: The text input from the user.
    - **file**: An optional image file upload.
    """
    final_response = ""
    file_path = None
    
    # --- Step 1: Handle file if it exists ---
    if file:
        try:
            file_path = os.path.join(UPLOAD_DIR, file.filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.raw, buffer)
            # If a file exists, the intent is almost certainly image-related.
            decision = "image_query"
        finally:
            # Ensure file.raw is closed
            if file and hasattr(file, 'raw'):
                file.raw.close()
    else:
        # --- Step 2: If no file, ask the Decision Agent ---
        choices = ["text_query", "image_query"]
        decision = decision_agent.choose_action(user_input=prompt, choices=choices).strip().lower()

    print(f"ROUTING DECISION: '{decision}' for prompt: '{prompt}'")

    # --- Step 3: Execute based on the decision ---
    if "image_query" in decision:
        if not file_path:
            return {"response": "You asked to analyze an image, but no image was provided. Please attach an image."}
        final_response = image_agent.analyze_image(user_prompt=prompt, image_path=file_path)
    else: # Default to text_query
        final_response = text_agent.understand_text(user_input=prompt)

    # --- Step 4: Cleanup ---
    if file_path and os.path.exists(file_path):
        os.remove(file_path)
        
    return {"response": final_response}
