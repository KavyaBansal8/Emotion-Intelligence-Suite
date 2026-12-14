import { Client } from "@gradio/client";

const CLASSIFIER_SPACE =
  import.meta.env.VITE_EMOTION_CLASSIFIER_SPACE || "KavyaBansal/EmotionClassifier";
const FAST_ENDPOINT = "/predict_audio_fast";

let clientPromise = null;

export function getEmotionClassifierClient() {
  if (!clientPromise) {
    clientPromise = Client.connect(CLASSIFIER_SPACE).catch((error) => {
      clientPromise = null;
      throw error;
    });
  }
  return clientPromise;
}

export async function warmupEmotionClassifier() {
  try {
    const client = await getEmotionClassifierClient();
    try {
      await client.predict("/warmup");
    } catch {
      await client.predict("/warmup", {});
    }
  } catch (error) {
    console.warn("Emotion classifier warmup skipped:", error?.message || error);
  }
}

function isMissingEndpointError(error) {
  const message = String(error?.message || error || "").toLowerCase();
  return (
    message.includes("predict_audio_fast") ||
    message.includes("not found") ||
    message.includes("404") ||
    message.includes("unknown endpoint")
  );
}

export async function analyzeEmotionAudio(audio, fallbackApiName = "/analyze_audio") {
  const client = await getEmotionClassifierClient();

  try {
    const result = await client.predict(FAST_ENDPOINT, { audio_path: audio });
    return result.data?.[0];
  } catch (error) {
    if (!isMissingEndpointError(error)) {
      throw error;
    }

    const result = await client.predict(fallbackApiName, { audio_path: audio });
    return result.data?.[0];
  }
}
