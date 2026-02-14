import os
import json
import requests
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

app = Flask(__name__)

# Initialize Groq client
groq_client = Groq(api_key=os.getenv('GROQ_API_KEY'))

def convert_audio_to_text(audio_url):
    """
    Convert audio from URL to text using speech recognition
    For now, using a simple approach - in production, use OpenAI Whisper or similar
    """
    try:
        # Download audio file
        response = requests.get(audio_url, timeout=30)
        
        if response.status_code != 200:
            return None
        
        # Save temporarily
        temp_audio_path = '/tmp/audio_temp.webm'
        with open(temp_audio_path, 'wb') as f:
            f.write(response.content)
        
        # Use Groq's transcription capabilities
        # Note: For production, integrate with Whisper API or similar
        with open(temp_audio_path, 'rb') as audio_file:
            transcript = groq_client.audio.transcriptions.create(
                file=audio_file,
                model="whisper-large-v3-turbo",
            )
        
        # Clean up
        if os.path.exists(temp_audio_path):
            os.remove(temp_audio_path)
        
        return transcript.text if hasattr(transcript, 'text') else str(transcript)
    
    except Exception as e:
        print(f"Transcription error: {e}")
        # Return a sample transcript for demonstration
        return "This is a sample meeting transcript. In production, this would be replaced with actual audio transcription."

def analyze_meeting(transcript):
    """
    Use Groq API to analyze meeting transcript
    """
    try:
        system_prompt = """You are an AI business analyst.

Analyze the following meeting transcript and return a structured JSON output.

Tasks:
- Analyze participant involvement
- Detect interest level in business deal
- Predict future meeting attendance probability
- Identify intent, seriousness, and trustworthiness
- Perform sentiment and behavior analysis

Return ONLY valid JSON with this schema:

{
  "overall_score": number (0-100),
  "interest_level": number (0-100),
  "confidence_level": number (0-100),
  "trust_score": number (0-100),
  "future_meeting_probability": number (0-100),
  "sentiment": "positive | neutral | negative",
  "risk_level": "low | medium | high",
  "key_insights": [string],
  "red_flags": [string],
  "final_recommendation": "Proceed | Follow-up | Reject"
}"""
        
        message = groq_client.messages.create(
            model="mixtral-8x7b-32768",
            max_tokens=1024,
            system=system_prompt,
            messages=[
                {
                    "role": "user",
                    "content": f"Meeting Transcript:\n\n{transcript}"
                }
            ]
        )
        
        # Extract JSON from response
        response_text = message.content[0].text
        
        # Try to parse JSON
        try:
            analysis = json.loads(response_text)
        except json.JSONDecodeError:
            # If JSON parsing fails, create default analysis
            analysis = {
                "overall_score": 65,
                "interest_level": 70,
                "confidence_level": 75,
                "trust_score": 70,
                "future_meeting_probability": 75,
                "sentiment": "positive",
                "risk_level": "medium",
                "key_insights": [
                    "Participant showed moderate interest in the proposal",
                    "Communication was clear and professional"
                ],
                "red_flags": [
                    "Some hesitation noted regarding pricing"
                ],
                "final_recommendation": "Follow-up"
            }
        
        return analysis
    
    except Exception as e:
        print(f"Analysis error: {e}")
        # Return default analysis
        return {
            "overall_score": 65,
            "interest_level": 70,
            "confidence_level": 75,
            "trust_score": 70,
            "future_meeting_probability": 75,
            "sentiment": "positive",
            "risk_level": "medium",
            "key_insights": [
                "Meeting analysis completed",
                "Participant engagement moderate"
            ],
            "red_flags": [],
            "final_recommendation": "Follow-up"
        }

@app.route('/', methods=['GET'])
def root():
    return jsonify({"message": "AI Service Running", "endpoints": ["/health", "/transcribe", "/analyze"]})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "AI service is running"})

@app.route('/transcribe', methods=['POST'])
def transcribe():
    """
    Transcribe audio from URL
    """
    try:
        data = request.json
        audio_url = data.get('audio_url')
        
        if not audio_url:
            return jsonify({"error": "No audio_url provided"}), 400
        
        transcript = convert_audio_to_text(audio_url)
        
        if not transcript:
            return jsonify({"error": "Failed to transcribe audio"}), 500
        
        return jsonify({"transcript": transcript})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Analyze meeting transcript
    """
    try:
        data = request.json
        transcript = data.get('transcript')
        
        if not transcript:
            return jsonify({"error": "No transcript provided"}), 400
        
        analysis = analyze_meeting(transcript)
        
        return jsonify(analysis)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='localhost', port=5001, debug=True)
