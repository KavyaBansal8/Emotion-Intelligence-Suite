import { audioBlobToWav } from "./audioUtils";

export { audioBlobToWav };

const CLASSIFIER_SPACE =
  import.meta.env.VITE_EMOTION_CLASSIFIER_SPACE ||
  "https://kavyabansal-emotionclassifier.hf.space";
const FAST_ENDPOINT = "/predict_audio_fast";
const API_PREFIX = "/gradio_api";

function getClassifierBaseUrl() {
  if (/^https?:\/\//.test(CLASSIFIER_SPACE)) {
    return CLASSIFIER_SPACE.replace(/\/+$/, "");
  }
  const [author, space] = CLASSIFIER_SPACE.split("/");
  return `https://${author.toLowerCase()}-${space.toLowerCase()}.hf.space`;
}

async function diagnoseClassifierConnection() {
  try {
    const response = await fetch(`${getClassifierBaseUrl()}${API_PREFIX}/info`, { mode: "cors" });
    return ` [api ${response.status}]`;
  } catch (error) {
    return ` [api failed: ${error?.message || error}]`;
  }
}

async function uploadAudio(blob) {
  const baseUrl = getClassifierBaseUrl();
  const file =
    blob instanceof File
      ? blob
      : new File([blob], "recording.wav", { type: blob.type || "audio/wav" });
  const formData = new FormData();
  formData.append("files", file);

  const response = await fetch(`${baseUrl}${API_PREFIX}/upload`, {
    method: "POST",
    body: formData,
    credentials: "omit",
  });
  if (!response.ok) {
    throw new Error(`Upload failed: HTTP ${response.status}`);
  }
  const paths = await response.json();
  const path = Array.isArray(paths) ? paths[0] : paths?.[0]?.path || paths?.path;
  if (!path) {
    throw new Error("Upload failed: no file path returned");
  }
  return { path, blob };
}

async function callClassifierApi(endpoint, data) {
  const baseUrl = getClassifierBaseUrl();
  const callUrl = `${baseUrl}${API_PREFIX}/call${endpoint}`;

  const callResponse = await fetch(callUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
    credentials: "omit",
  });
  if (!callResponse.ok) {
    throw new Error(`Call failed: HTTP ${callResponse.status}`);
  }
  const { event_id: eventId } = await callResponse.json();
  if (!eventId) {
    throw new Error("Call failed: no event_id returned");
  }

  const streamResponse = await fetch(`${callUrl}/${eventId}`, {
    headers: { Accept: "text/event-stream" },
    credentials: "omit",
  });
  if (!streamResponse.ok || !streamResponse.body) {
    throw new Error(`Stream failed: HTTP ${streamResponse.status}`);
  }

  const reader = streamResponse.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;
  let result;

  while (!completed) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() || "";

    for (const chunk of chunks) {
      let event = "message";
      let data = "";
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) {
          event = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          data += line.slice(5).trim();
        }
      }
      if (!data) continue;
      if (event === "error") {
        throw new Error(`Space error: ${data}`);
      }
      if (event === "complete") {
        result = JSON.parse(data);
        completed = true;
        break;
      }
    }
    if (done) break;
  }

  if (!completed) {
    throw new Error("Stream ended before completion");
  }
  return result;
}

async function predictWithUpload(endpoint, blob) {
  const { path } = await uploadAudio(blob);
  const fileData = {
    path,
    orig_name: blob?.name || "recording.wav",
    mime_type: blob?.type || "audio/wav",
    meta: { _type: "gradio.FileData" },
  };
  return callClassifierApi(endpoint, [fileData]);
}

export async function warmupEmotionClassifier() {
  try {
    await callClassifierApi("/warmup", []);
  } catch (error) {
    console.warn("Emotion classifier warmup skipped:", error?.message || error);
  }
}

export async function analyzeEmotionAudio(audio, fallbackApiName = "/analyze_audio") {
  try {
    const result = await predictWithUpload(FAST_ENDPOINT, audio);
    return result?.[0];
  } catch (error) {
    console.warn(`Fast emotion endpoint failed, falling back to ${fallbackApiName}:`, error?.message || error);
    try {
      const result = await predictWithUpload(fallbackApiName, audio);
      return result?.[0];
    } catch (fallbackError) {
      const diagnostic = await diagnoseClassifierConnection();
      const wrapped = new Error(`${fallbackError?.message || fallbackError}${diagnostic}`);
      wrapped.cause = fallbackError;
      throw wrapped;
    }
  }
}
