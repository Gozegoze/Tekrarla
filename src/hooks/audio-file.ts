import { IMPORT_RATE } from "@/lib/audio-import";

type AudioContextClass = typeof AudioContext;

/**
 * Opens a sound or video file picked by the parent and returns its sound as mono samples at
 * IMPORT_RATE. Throws when this browser cannot read the file (Opus on an older iPhone).
 */
export async function decodeAudioFile(file: Blob): Promise<Float32Array> {
  const w = window as unknown as {
    AudioContext?: AudioContextClass;
    webkitAudioContext?: AudioContextClass;
  };
  const Context = w.AudioContext ?? w.webkitAudioContext;
  if (!Context) throw new Error("no audio");
  const ctx = new Context();
  try {
    const bytes = await file.arrayBuffer();
    // The callback form also works on older iPhones.
    const decoded = await new Promise<AudioBuffer>((resolve, reject) => {
      const pending = ctx.decodeAudioData(bytes, resolve, reject) as
        Promise<AudioBuffer> | undefined;
      pending?.then(resolve, reject);
    });
    const offline = new OfflineAudioContext(
      1,
      Math.max(1, Math.ceil(decoded.duration * IMPORT_RATE)),
      IMPORT_RATE,
    );
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    return (await offline.startRendering()).getChannelData(0);
  } finally {
    void ctx.close().catch(() => undefined);
  }
}
