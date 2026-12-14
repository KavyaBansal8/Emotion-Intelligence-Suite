import { Client } from "@gradio/client";

const CLASSIFIER_SPACE =
  import.meta.env.VITE_EMOTION_CLASSIFIER_SPACE ||
  "https://kavyabansal-emotionclassifier.hf.space";
const FAST_ENDPOINT = "/predict_audio_fast";

function getClassifierBaseUrl() {
  if (/^https?:\/\//.test(CLASSIFIER_SPACE)) {
    return CLASSIFIER_SPACE.replace(/\/+$/, "");
  }
  const [author, space] = CLASSIFIER_SPACE.split("/");
  return `https://${author.toLowerCase()}-${space.toLowerCase()}.hf.space`;
}

async function diagnoseClassifierConnection() {
  try {
    const response = await fetch(`${getClassifierBaseUrl()}/config`, { mode: "cors" });
    return ` [config ${response.status}]`;
  } catch (error) {
    return ` [config failed: ${error?.message || error}]`;
  }
}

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

function writeWavString(view, offset, value) {
  for (let i = 0; i < value.length; i += 1) {
    view.setUint8(offset + i, value.charCodeAt(i));
  }
}

function audioBufferToWav(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataLength = audioBuffer.length * blockAlign;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  writeWavString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeWavString(view, 8, "WAVE");
  writeWavString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeWavString(view, 36, "data");
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < audioBuffer.length; i += 1) {
    for (let channel = 0; channel < numChannels; channel += 1) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(channel)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export async function audioBlobToWav(blob) {
  if (blob.type === "audio/wav" || blob.type === "audio/x-wav") {
    return blob;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  const audioContext = new AudioContextConstructor();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const decoded = await audioContext.decodeAudioData(arrayBuffer);

    let outputBuffer = decoded;
    const OfflineAudioContextConstructor =
      window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (OfflineAudioContextConstructor && decoded.duration > 0) {
      try {
        const targetSampleRate = 16000;
        const offlineContext = new OfflineAudioContextConstructor(
          1,
          Math.max(1, Math.ceil(decoded.duration * targetSampleRate)),
          targetSampleRate
        );
        const source = offlineContext.createBufferSource();
        source.buffer = decoded;
        source.connect(offlineContext.destination);
        source.start();
        outputBuffer = await offlineContext.startRendering();
      } catch (resampleError) {
        console.warn("Could not resample recording to 16 kHz WAV:", resampleError);
      }
    }

    return audioBufferToWav(outputBuffer);
  } finally {
    await audioContext.close?.();
  }
}

export async function analyzeEmotionAudio(audio, fallbackApiName = "/analyze_audio", retried = false) {
  try {
    const client = await getEmotionClassifierClient();

    try {
      const result = await client.predict(FAST_ENDPOINT, { audio_path: audio });
      return result.data?.[0];
    } catch (error) {
      console.warn(`Fast emotion endpoint failed, falling back to ${fallbackApiName}:`, error?.message || error);
      const result = await client.predict(fallbackApiName, { audio_path: audio });
      return result.data?.[0];
    }
  } catch (error) {
    if (!retried) {
      clientPromise = null;
      return analyzeEmotionAudio(audio, fallbackApiName, true);
    }
    const diagnostic = await diagnoseClassifierConnection();
    const wrapped = new Error(`${error?.message || error}${diagnostic}`);
    wrapped.cause = error;
    throw wrapped;
  }
}
