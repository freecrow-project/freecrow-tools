type FFmpeg = import("@ffmpeg/ffmpeg").FFmpeg;

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

export function getFFmpeg(): Promise<FFmpeg> {
  if (instance) return Promise.resolve(instance);
  loading ??= (async () => {
    const url: string = "/ffmpeg/lib/index.js";
    const mod: typeof import("@ffmpeg/ffmpeg") = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url);
    const ff: FFmpeg = new mod.FFmpeg();
    await ff.load({ coreURL: "/ffmpeg/ffmpeg-core.js", wasmURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm" });
    instance = ff;
    return ff;
  })().catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

export function cancelFFmpeg(): void {
  instance?.terminate();
  instance = null;
  loading = null;
}

export interface RunHooks {
  onLoaded?: () => void;
  onExec?: (args: string[]) => void;
  onEncoded?: () => void;
  onLog?: (message: string) => void;
}

export async function runFFmpeg(
  file: File,
  outName: string,
  buildArgs: (input: string, output: string) => string[],
  onProgress: (ratio: number) => void,
  hooks: RunHooks = {},
): Promise<Blob> {
  const ff = await getFFmpeg();
  hooks.onLoaded?.();
  const input = `input.${(file.name.split(".").pop() ?? "bin").replace(/[^\w]/g, "")}`;
  const handler = ({ progress }: { progress: number }) => onProgress(Math.min(1, Math.max(0, progress)));
  const logHandler = ({ message }: { message: string }) => hooks.onLog?.(message);
  ff.on("progress", handler);
  ff.on("log", logHandler);
  try {
    await ff.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    const args = buildArgs(input, outName);
    hooks.onExec?.(args);
    const code = await ff.exec(args);
    if (code !== 0) throw new Error(`ffmpeg exit ${code}`);
    hooks.onEncoded?.();
    const data = (await ff.readFile(outName)) as Uint8Array;
    return new Blob([data.slice().buffer], { type: "application/octet-stream" });
  } finally {
    ff.off("progress", handler);
    ff.off("log", logHandler);
    await ff.deleteFile(input).catch(() => undefined);
    await ff.deleteFile(outName).catch(() => undefined);
  }
}
