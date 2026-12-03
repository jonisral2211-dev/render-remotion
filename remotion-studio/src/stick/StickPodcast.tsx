import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type Palabra = { w: string; t: number; d: number };
type Beat = { n: number; voz: string; texto: string; categoria: string; color: string; ficha: string | null; start: number; end: number; palabras_t: Palabra[] };
type Ficha = { id: string; tipo: string; titulo: string; detalle: string; conecta_con: string[]; categoria: string; color: string; aparece_en_beat: number; pagina: number; col: number; fila: number; img?: string };
export type StickProps = { fps: number; width: number; height: number; durationInFrames: number; job: string; audio?: string; beats: Beat[]; fichas: Ficha[]; imgs: { wide: string; marco: string; dana: string } };

const ETQ: Record<string, string> = { HECHO: "HECHO DOCUMENTADO", ESPECULACION: "DISPUTA / TEORÍA", PSICOLOGIA_OSCURA: "PSICOLOGÍA" };
const BX = 760, BY = 90, CW = 360, CH = 255; // zona del tablero
const pos = (f: Ficha) => ({ x: BX + 20 + f.col * CW, y: BY + 40 + f.fila * (CH + 30) });
const rot = (id: string) => ((parseInt(id.replace(/\D/g, ""), 10) * 37) % 9 - 4) * 0.8;

export const StickPodcast: React.FC<StickProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = p.beats.find((b) => t >= b.start - 0.05 && t <= b.end + 0.18) || [...p.beats].reverse().find((b) => t > b.end) || p.beats[0];
  const fichaBeat = [...p.beats].filter((b) => b.ficha && t >= b.start - 0.05).pop();
  const activa = fichaBeat ? p.fichas.find((f) => f.id === fichaBeat.ficha)! : p.fichas[0];
  const pagina = activa.pagina;
  const visibles = p.fichas.filter((f) => f.pagina === pagina && (p.beats.find((b) => b.n === f.aparece_en_beat)!.start - 0.05) <= t);
  const tPag = Math.max(0, t - Math.min(...p.fichas.filter((f) => f.pagina === pagina).map((f) => p.beats.find((b) => b.n === f.aparece_en_beat)!.start)));
  const sp = (from: number) => spring({ frame: frame - Math.round(from * fps), fps, config: { damping: 11, stiffness: 140, mass: 0.7 } });

  // cámara de tablero: zoom suave hacia la ficha activa
  const act = sp(p.beats.find((b) => b.n === activa.aparece_en_beat)!.start);
  const ap = pos(activa);
  const zoom = 1 + 0.10 * act;
  const ox = ap.x + 165, oy = ap.y + 120;

  // imagen del locutor
  const loc = beat.voz === "MARCO" ? p.imgs.marco : p.imgs.dana;
  const hablando = t >= beat.start && t <= beat.end;
  const bob = hablando ? Math.sin(frame / 3.2) * 4 : 0;
  const breath = 1.04 + Math.sin(frame / 40) * 0.012;
  const introWide = beat.n <= 2 || beat.n >= p.beats.length - 1;
  const colVoz = beat.voz === "MARCO" ? "#60A5FA" : "#F472B6";

  // subtítulos (3 palabras)
  const ws = beat.palabras_t;
  const idx = Math.max(0, ws.findIndex((w) => t < w.t + w.d));
  const cur = ws.length ? (idx === -1 ? ws.length - 1 : idx) : 0;
  const g0 = Math.floor(cur / 3) * 3;
  const chunk = ws.slice(g0, g0 + 3);
  const ymax = hablando ? 1 : 0;

  const lines: { a: Ficha; b: Ficha; at: number }[] = [];
  for (const f of visibles) for (const id of f.conecta_con) {
    const b = visibles.find((v) => v.id === id);
    if (b) lines.push({ a: f, b, at: p.beats.find((x) => x.n === b.aparece_en_beat)!.start });
  }

  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg,#0B1226,#16213E)", fontFamily: "Poppins, Montserrat, Arial, sans-serif" }}>
      {p.audio ? <Audio src={staticFile(`${p.job}/${p.audio}`)} /> : null}
      {/* panel locutor */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 740, height: 1080, overflow: "hidden" }}>
        <Img src={staticFile(`${p.job}/${introWide ? p.imgs.wide : loc}`)} style={{ position: "absolute", left: 0, top: bob, width: 740, height: 1080, objectFit: "cover", objectPosition: introWide ? "50% 50%" : "66% 50%", transform: `scale(${breath})`, transformOrigin: "50% 60%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(11,18,38,0) 70%,rgba(11,18,38,0.95) 100%)" }} />
        <div style={{ position: "absolute", left: 36, top: 36, padding: "8px 22px", borderRadius: 40, background: colVoz, color: "#0B1226", fontWeight: 800, fontSize: 30, letterSpacing: 3, opacity: introWide ? 0 : 1 }}>{beat.voz}</div>
      </div>

      {/* tablero de corcho */}
      <div style={{ position: "absolute", left: BX - 20, top: BY - 30, width: 1180, height: 850, borderRadius: 24, overflow: "hidden", boxShadow: "0 18px 60px rgba(0,0,0,0.55)", border: "14px solid #7B4B1E", background: "radial-gradient(circle at 30% 20%,#C99A5B,#A97B44 60%,#8F6636)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.22, backgroundImage: "radial-gradient(#5b3a17 1.2px,transparent 1.4px)", backgroundSize: "9px 9px" }} />
      </div>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          {lines.map((l, i) => {
            const A = pos(l.a), B = pos(l.b);
            const x1 = A.x + 165, y1 = A.y + 20, x2 = B.x + 165, y2 = B.y + 20;
            const len = Math.hypot(x2 - x1, y2 - y1);
            const k = interpolate(t - l.at, [0.5, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E11D48" strokeWidth={5} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} opacity={0.95} />;
          })}
        </svg>
        {visibles.map((f) => {
          const s = sp(p.beats.find((b) => b.n === f.aparece_en_beat)!.start);
          const P = pos(f);
          const esAct = f.id === activa.id;
          const pulso = esAct ? 1 + Math.sin(frame / 7) * 0.012 : 1;
          const cont = f.tipo === "contradiccion";
          const shake = cont && esAct && t - p.beats.find((b) => b.n === f.aparece_en_beat)!.start < 0.8 ? Math.sin(frame * 2.1) * 4 : 0;
          return (
            <div key={f.id} style={{ position: "absolute", left: P.x + shake, top: P.y, width: 330, minHeight: 205, transform: `scale(${(0.5 + 0.5 * s) * pulso}) rotate(${rot(f.id)}deg)`, opacity: Math.min(1, s * 1.6), background: "#FFF8E7", borderRadius: 8, boxShadow: esAct ? `0 0 0 6px ${f.color}, 0 14px 30px rgba(0,0,0,0.5)` : "0 8px 20px rgba(0,0,0,0.4)", padding: "26px 20px 16px", borderTop: `14px solid ${f.color}` }}>
              <div style={{ position: "absolute", left: 150, top: -12, width: 26, height: 26, borderRadius: 13, background: "#DC2626", boxShadow: "0 3px 6px rgba(0,0,0,0.5)" }} />
              <div style={{ fontSize: 17, fontWeight: 700, color: f.color, letterSpacing: 1.5 }}>{(f.tipo || "").toUpperCase()} · {ETQ[f.categoria]}</div>
              <div style={{ fontSize: 31, fontWeight: 800, color: "#1F2937", lineHeight: 1.12, marginTop: 8 }}>{f.titulo}</div>
              <div style={{ fontSize: 22, color: "#374151", marginTop: 8, lineHeight: 1.25 }}>{f.detalle}</div>
              {cont && esAct ? <div style={{ position: "absolute", right: -14, top: -30, transform: "rotate(10deg)", background: "#DC2626", color: "#fff", fontWeight: 900, fontSize: 24, padding: "6px 14px", borderRadius: 6, opacity: interpolate(t - p.beats.find((b) => b.n === f.aparece_en_beat)!.start, [0.2, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>¡CONTRADICCIÓN!</div> : null}
            </div>
          );
        })}
      </AbsoluteFill>

      {/* leyenda */}
      <div style={{ position: "absolute", right: 40, top: 22, display: "flex", gap: 18, fontSize: 20, color: "#E5E7EB", fontWeight: 600 }}>
        {[["#3B82F6", "Hecho"], ["#F59E0B", "Disputa"], ["#EF4444", "Psicología"]].map(([c, n]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 16, height: 16, borderRadius: 8, background: c, display: "inline-block" }} />{n}</div>
        ))}
      </div>

      {/* subtítulos */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "linear-gradient(0deg,rgba(11,18,38,0.92),rgba(11,18,38,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", fontSize: 62, fontWeight: 800, color: "#fff", opacity: ymax || interpolate(t - beat.end, [0, 0.2], [1, 0], { extrapolateRight: "clamp" }), textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>
        {chunk.map((w, i) => {
          const on = t >= w.t && t < w.t + w.d + 0.05;
          return <span key={g0 + i} style={{ margin: "0 12px", color: on ? "#FDE047" : "#fff", display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
