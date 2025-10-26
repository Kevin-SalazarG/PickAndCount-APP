const API_BASE_URL = 'http://localhost:8000';

export interface TranscriptionItem {
  product_name: string;
  amount: number;
}

export interface TranscriptionResponse {
  text: string;
  language: string | null;
  items: TranscriptionItem[];
  timestamp: string;
}

export interface ApiError {
  error: string;
  detail?: string;
  timestamp: string;
}

export interface GenerateImageRequest {
  product_name: string;
  canvas_name?: string;
}

export interface GenerateImageResponse {
  image_base64: string;
  product_name: string;
  canvas_name: string;
  prompt_used: string;
  timestamp: string;
}

export interface TextToSpeechRequest {
  text: string;
  voice_id?: string;
}

export interface TextToSpeechResponse {
  audio_base64: string;
  text: string;
  voice_id: string;
  timestamp: string;
}

export async function transcribeAudio(audioUri: string): Promise<TranscriptionResponse> {
  try {
    const formData = new FormData();

    let audioBlob: Blob;

    if (audioUri.startsWith('blob:')) {
      const blobResponse = await fetch(audioUri);
      audioBlob = await blobResponse.blob();
    } else {
      const fileResponse = await fetch(audioUri);
      audioBlob = await fileResponse.blob();
    }

    formData.append('file', audioBlob, 'recording.m4a');

    const response = await fetch(`${API_BASE_URL}/api/speech-to-text`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    const data: TranscriptionResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Transcription failed: ${error.message}`);
    }
    throw new Error('Unknown transcription error');
  }
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}

export async function textToSpeech(text: string, voiceId?: string): Promise<TextToSpeechResponse> {
  try {
    const requestBody: TextToSpeechRequest = {
      text,
      voice_id: voiceId || "21m00Tcm4TlvDq8ikWAM"
    };

    const response = await fetch(`${API_BASE_URL}/api/text-to-speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData: ApiError = await response.json();
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    const data: TextToSpeechResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Text-to-speech failed: ${error.message}`);
    }
    throw new Error('Unknown text-to-speech error');
  }
}
