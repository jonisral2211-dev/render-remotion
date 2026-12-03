import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BloqueProps } from "./common";
import { Fondo } from "./Fondo";

// Clip .mp4 en movimiento (silenciado: la narración es la pista de voz), en bucle si es más corto que la escena.
// Clips de Blender (blender_clip): secuencia de JPG (`frames_dir` + `frames_n`, f_00001.jpg...) mostrada con <Img> = sin decodificar vídeo
// (el decodificador de <Video> agotaba el tiempo en Chrome headless sin GPU). Se queda en el último fotograma si la escena es más larga.
export const VideoClip: React.FC<BloqueProps> = ({ escena, tema }) => {
  const e = escena as unknown as { frames_dir?: string; frames_n?: number; media?: string | null };
  const frame = useCurrentFrame();
  if (e.frames_dir && e.frames_n) {
    const i = Math.min(Math.max(frame, 0), e.frames_n - 1) + 1;
    return (
      <AbsoluteFill style={{ backgroundColor: tema.paleta.fondo }}>
        <Img src={staticFile(`${e.frames_dir}/f_${String(i).padStart(5, "0")}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: tema.paleta.fondo }}>
      <Fondo media={escena.media} />
    </AbsoluteFill>
  );
};
