const API_PREFIX = "/gradio_api";

function spaceBaseUrl(space) {
  if (/^https?:\/\//.test(space)) {
    return space.replace(/\/+$/, "");
  }
  const [author, name] = space.split("/");
  return `https://${author.toLowerCase()}-${name.toLowerCase()}.hf.space`;
}

async function uploadSpaceFile(space, blob, filename, mimeType) {
  const baseUrl = spaceBaseUrl(space);
  const file =
    blob instanceof File
      ? blob
      : new File([blob], filename, { type: mimeType || blob.type || "application/octet-stream" });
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
  return path;
}

async function callSpaceApi(space, endpoint, data) {
  const baseUrl = spaceBaseUrl(space);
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
      let dataText = "";
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) {
          event = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataText += line.slice(5).trim();
        }
      }
      if (!dataText) continue;
      if (event === "error") {
        throw new Error(`Space error: ${dataText}`);
      }
      if (event === "complete") {
        result = JSON.parse(dataText);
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

export async function predictSpaceFile(space, endpoint, blob, filename = "audio.wav", mimeType = "audio/wav") {
  const path = await uploadSpaceFile(space, blob, filename, mimeType);
  const fileData = {
    path,
    orig_name: filename,
    mime_type: mimeType,
    meta: { _type: "gradio.FileData" },
  };
  return callSpaceApi(space, endpoint, [fileData]);
}

export async function predictSpaceText(space, endpoint, text) {
  return callSpaceApi(space, endpoint, [text]);
}

export async function predictSpaceFileParams(
  space,
  endpoint,
  blob,
  extraData = [],
  filename = "audio.wav",
  mimeType = "audio/wav"
) {
  const path = await uploadSpaceFile(space, blob, filename, mimeType);
  const fileData = {
    path,
    orig_name: filename,
    mime_type: mimeType,
    meta: { _type: "gradio.FileData" },
  };
  return callSpaceApi(space, endpoint, [fileData, ...extraData]);
}

export async function warmupSpace(space, endpoint = "/warmup") {
  try {
    await callSpaceApi(space, endpoint, []);
  } catch (error) {
    console.warn(`Gradio warmup skipped for ${space}:`, error?.message || error);
  }
}
