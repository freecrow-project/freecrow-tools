import { describe, expect, it } from "vitest";
import { audioArgs, classifyFfmpegError, compressArgs, cutArgs, mp3Args, outputName, parseFfmpegTime, trimArgs, trimExt } from "./ffmpegArgs";

describe("recorte", () => {
  it("mantiene el formato original si se puede codificar", () => {
    expect(trimExt("a.flac", "original")).toBe("flac");
    expect(trimExt("a.opus", "original")).toBe("mp3");
    expect(trimExt("a.flac", "wav")).toBe("wav");
  });
  it("corta con -ss/-t y aplica fundidos", () => {
    expect(trimArgs("in.mp3", "out.mp3", "mp3", { start: 12.4, end: 41, fadeIn: true, fadeOut: true })).toEqual([
      "-hide_banner", "-ss", "12.4", "-i", "in.mp3", "-t", "28.6", "-vn",
      "-af", "afade=t=in:d=1,afade=t=out:st=27.6:d=1", "-c:a", "libmp3lame", "-b:a", "320k", "out.mp3",
    ]);
  });
  it("sin fundidos no lleva filtro y acorta el fundido en clips cortos", () => {
    expect(trimArgs("a", "b.wav", "wav", { start: 0, end: 5, fadeIn: false, fadeOut: false })).not.toContain("-af");
    expect(trimArgs("a", "b.wav", "wav", { start: 0, end: 1, fadeIn: true, fadeOut: false })).toContain("afade=t=in:d=0.5");
  });
  it("lee el tiempo de la salida de ffmpeg", () => {
    expect(parseFfmpegTime("size=  1144kB time=00:00:28.60 bitrate= 320.0kbits/s")).toBeCloseTo(28.6);
    expect(parseFfmpegTime("time=N/A")).toBeNull();
  });
  it("clasifica errores", () => {
    expect(classifyFfmpegError(new Error("x"), [], false)).toBe("LOAD_FAILED");
    expect(classifyFfmpegError(new Error("ffmpeg exit 1"), ["Invalid data found when processing input"], true)).toBe("DECODE_FAILED");
    expect(classifyFfmpegError(new Error("ffmpeg exit 1"), [], true)).toBe("FFMPEG_FAILED");
  });
});

describe("ffmpegArgs", () => {
  it("extrae mp3 sin vídeo con bitrate", () => {
    expect(audioArgs("in.mp4", "out.mp3", { format: "mp3", bitrate: 192 })).toEqual([
      "-i", "in.mp4", "-vn", "-c:a", "libmp3lame", "-b:a", "192k", "out.mp3",
    ]);
  });
  it("wav no lleva bitrate", () => {
    expect(audioArgs("in.mp3", "out.wav", { format: "wav", bitrate: 128 })).toEqual([
      "-i", "in.mp3", "-vn", "-c:a", "pcm_s16le", "out.wav",
    ]);
  });
  it("ogg usa libvorbis y flac no lleva bitrate", () => {
    expect(audioArgs("a", "b.ogg", { format: "ogg", bitrate: 96 })).toContain("libvorbis");
    expect(audioArgs("a", "b.flac", { format: "flac", bitrate: 96 })).not.toContain("-b:a");
  });
  it("recorta con -ss y -to", () => {
    expect(cutArgs("in.mp3", "out.mp3", 1.5, 10)).toEqual([
      "-ss", "1.5", "-to", "10", "-i", "in.mp3", "-c:a", "libmp3lame", "-b:a", "192k", "out.mp3",
    ]);
  });
  it("comprime con crf y escala opcional", () => {
    expect(compressArgs("in.mov", "out.mp4", { crf: 28, height: 720 })).toEqual([
      "-i", "in.mov", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28",
      "-vf", "scale=-2:720", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "out.mp4",
    ]);
    expect(compressArgs("in.mov", "out.mp4", { crf: 23, height: 0 })).not.toContain("-vf");
    const mute = compressArgs("in.mov", "out.mp4", { crf: 23, height: 0, mute: true });
    expect(mute).toContain("-an");
    expect(mute).not.toContain("aac");
  });
  it("vídeo a mp3: primera pista de audio, bitrate y normalizado opcional", () => {
    expect(mp3Args("in.mp4", "out.mp3", { bitrate: 192, normalize: false })).toEqual([
      "-hide_banner", "-i", "in.mp4", "-vn", "-map", "0:a:0", "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", "out.mp3",
    ]);
    expect(mp3Args("in.mp4", "out.mp3", { bitrate: 320, normalize: true })).toContain("loudnorm");
  });
  it("detecta vídeos sin pista de audio", () => {
    expect(classifyFfmpegError(new Error("ffmpeg exit 1"), ["Stream map '0:a:0' matches no streams."], true)).toBe("NO_AUDIO_TRACK");
  });
  it("nombra la salida", () => {
    expect(outputName("Mi vídeo.mp4", "mp3")).toBe("Mi vídeo.mp3");
    expect(outputName("a.b.mov", "mp4", "-comprimido")).toBe("a.b-comprimido.mp4");
  });
});
