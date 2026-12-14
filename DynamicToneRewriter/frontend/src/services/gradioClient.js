import { Client } from "@gradio/client";

const clientPromises = new Map();
const warmupPromises = new Map();

export function getGradioClient(space) {
  let clientPromise = clientPromises.get(space);
  if (!clientPromise) {
    clientPromise = Client.connect(space).catch((error) => {
      clientPromises.delete(space);
      throw error;
    });
    clientPromises.set(space, clientPromise);
  }
  return clientPromise;
}

export async function predictGradio(space, apiName, payload = {}) {
  const client = await getGradioClient(space);
  return client.predict(apiName, payload);
}

export function warmupGradioSpace(space, apiName = "/warmup") {
  if (!warmupPromises.has(space)) {
    warmupPromises.set(
      space,
      (async () => {
        try {
          const client = await getGradioClient(space);
          try {
            await client.predict(apiName);
          } catch {
            await client.predict(apiName, {});
          }
        } catch (error) {
          warmupPromises.delete(space);
          console.warn(`Gradio warmup skipped for ${space}:`, error?.message || error);
        }
      })()
    );
  }
  return warmupPromises.get(space);
}
