import type { MotionKeyframe } from "./motion";

export interface AnimationClip {
  id: string;
  name: string;
  description: string;
  duration: number;
  frames: MotionKeyframe[];
  custom?: boolean;
}

const STORAGE_KEY = "xcoira.animation.library.v1";

export const BUILT_IN_ANIMATIONS: AnimationClip[] = [
  { id: "idle", name: "Idle / breathing", description: "A gentle character idle with subtle movement.", duration: 4, frames: [
    { time: 0, x: 50, y: 57, scale: 100, pose: "standing", expression: "neutral" },
    { time: 2, x: 50, y: 56, scale: 101, pose: "standing", expression: "neutral" },
    { time: 4, x: 50, y: 57, scale: 100, pose: "standing", expression: "neutral" }
  ]},
  { id: "walk", name: "Walk cycle", description: "A travelling walk with alternating body poses.", duration: 4, frames: [
    { time: 0, x: 44, y: 57, scale: 100, pose: "standing", expression: "neutral" },
    { time: 1, x: 48, y: 57, scale: 100, pose: "running", expression: "neutral" },
    { time: 2, x: 52, y: 57, scale: 100, pose: "standing", expression: "neutral" },
    { time: 3, x: 56, y: 57, scale: 100, pose: "running", expression: "neutral" },
    { time: 4, x: 60, y: 57, scale: 100, pose: "standing", expression: "neutral" }
  ]},
  { id: "run", name: "Run burst", description: "A faster travelling action sequence.", duration: 3, frames: [
    { time: 0, x: 40, y: 57, scale: 100, pose: "action", expression: "angry" },
    { time: .75, x: 47, y: 56, scale: 101, pose: "running", expression: "angry" },
    { time: 1.5, x: 55, y: 57, scale: 102, pose: "running", expression: "angry" },
    { time: 2.25, x: 63, y: 56, scale: 101, pose: "running", expression: "angry" },
    { time: 3, x: 70, y: 57, scale: 100, pose: "action", expression: "angry" }
  ]},
  { id: "jump", name: "Jump", description: "A crouch, jump and landing sequence.", duration: 3, frames: [
    { time: 0, x: 50, y: 60, scale: 100, pose: "action", expression: "focused" as MotionKeyframe["expression"] },
    { time: .7, x: 50, y: 48, scale: 103, pose: "jumping", expression: "surprised" },
    { time: 1.5, x: 50, y: 36, scale: 105, pose: "jumping", expression: "happy" },
    { time: 2.3, x: 50, y: 48, scale: 103, pose: "jumping", expression: "happy" },
    { time: 3, x: 50, y: 57, scale: 100, pose: "standing", expression: "happy" }
  ]},
  { id: "celebrate", name: "Celebrate", description: "An upbeat celebratory movement.", duration: 3, frames: [
    { time: 0, x: 50, y: 57, scale: 100, pose: "standing", expression: "happy" },
    { time: .75, x: 50, y: 50, scale: 104, pose: "jumping", expression: "happy" },
    { time: 1.5, x: 50, y: 46, scale: 106, pose: "jumping", expression: "happy" },
    { time: 2.25, x: 50, y: 51, scale: 103, pose: "jumping", expression: "happy" },
    { time: 3, x: 50, y: 57, scale: 100, pose: "standing", expression: "happy" }
  ]},
  { id: "battle", name: "Battle stance", description: "A dramatic ready stance with an intense expression.", duration: 2, frames: [
    { time: 0, x: 50, y: 57, scale: 100, pose: "standing", expression: "neutral" },
    { time: .5, x: 50, y: 57, scale: 103, pose: "action", expression: "angry" },
    { time: 2, x: 50, y: 57, scale: 103, pose: "action", expression: "angry" }
  ]}
];

export function loadAnimationLibrary(): AnimationClip[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [...BUILT_IN_ANIMATIONS];
    const custom = saved.filter((clip): clip is AnimationClip => !!clip && typeof clip.id === "string" && typeof clip.name === "string" && Array.isArray(clip.frames));
    return [...BUILT_IN_ANIMATIONS, ...custom.map(clip => ({ ...clip, custom: true }))];
  } catch { return [...BUILT_IN_ANIMATIONS]; }
}

export function saveAnimationClip(name: string, frames: MotionKeyframe[]): AnimationClip | null {
  const cleanName = name.trim().slice(0, 32);
  const ordered = [...frames].filter(frame => Number.isFinite(frame.time) && frame.time >= 0 && frame.time <= 10).sort((a, b) => a.time - b.time);
  if (!cleanName || ordered.length < 2) return null;
  const first = ordered[0].time;
  const last = ordered[ordered.length - 1].time;
  const clip: AnimationClip = {
    id: "custom-" + Date.now().toString(36),
    name: cleanName,
    description: "Saved from your character's motion timeline.",
    duration: Math.max(.1, last - first),
    frames: ordered.map(frame => ({ ...frame, time: Number((frame.time - first).toFixed(3)) })),
    custom: true
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const library = Array.isArray(saved) ? saved.filter(item => item && typeof item.id === "string") : [];
    library.push(clip);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    return clip;
  } catch { return null; }
}
