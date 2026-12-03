import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Capa de EFECTOS independiente (HyperFrames -> secuencia PNG RGBA f_00001.png...). Va en bucle sobre la escena, con fundido de entrada/salida de 0,4 s.
// Se muestra con <Img> (sin decodificar vídeo: el decodificador de <Video> agota el tiempo en Chrome headless sin GPU).
export const FxCapa: React.FC<{ dir: string; n: number; dur: number; opacidad?: number }> = ({ dir, n, dur, opacidad = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = (frame % n) + 1;
  const fade = Math.round(0.4 * fps);
  const o = interpolate(frame, [0, fade, Math.max(fade + 1, dur - fade), Math.max(fade + 2, dur)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * opacidad;
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <Img src={staticFile(`${dir}/f_${String(f).padStart(5, "0")}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
