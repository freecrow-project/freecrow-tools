import { describe, expect, it } from "vitest";
import { mapWhisperChunks, resampleTo16Khz, splitAudio } from "./whisper";

describe("splitAudio", () => {
  it("divide el audio en ventanas de 30 segundos y conserva el desplazamiento", () => {
    const audio = Float32Array.from({ length: 65 }, (_, i) => i);

    const chunks = splitAudio(audio, 1, 30);

    expect(chunks.map(({ offset, audio: part }) => [offset, part.length])).toEqual([
      [0, 30],
      [30, 30],
      [60, 5],
    ]);
    expect(Array.from(chunks[2].audio)).toEqual([60, 61, 62, 63, 64]);
  });
});

describe("resampleTo16Khz", () => {
  it("remuestrea por interpolación lineal y no altera la entrada", () => {
    const input = Float32Array.from([0, 1, 0, -1]);

    const output = resampleTo16Khz(input, 8_000);

    expect(Array.from(output)).toEqual([0, 0.5, 1, 0.5, 0, -0.5, -1, -1]);
    expect(Array.from(input)).toEqual([0, 1, 0, -1]);
  });

  it("devuelve una copia si el audio ya está a 16 kHz", () => {
    const input = Float32Array.from([0.25, -0.25]);
    const output = resampleTo16Khz(input, 16_000);

    expect(output).not.toBe(input);
    expect(output).toEqual(input);
  });
});

describe("mapWhisperChunks", () => {
  it("convierte timestamps relativos en segmentos absolutos y omite texto vacío", () => {
    expect(
      mapWhisperChunks(
        [
          { text: " Hello ", timestamp: [0.2, 2.4] },
          { text: "   ", timestamp: [2.4, 3] },
          { text: "world", timestamp: [3, null] },
        ],
        30,
        8,
      ),
    ).toEqual([
      { start: 30.2, end: 32.4, text: "Hello" },
      { start: 33, end: 38, text: "world" },
    ]);
  });
});
