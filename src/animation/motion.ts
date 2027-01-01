export interface MotionKeyframe {
  time: number;
  x: number;
  y: number;
  scale: number;
  expression?: "neutral" | "happy" | "sad" | "angry" | "surprised" | "blink" | "talking";
  pose?: "standing" | "action" | "running" | "jumping";
  rig?: { leftArm: number; rightArm: number; leftLeg: number; rightLeg: number };
}

export function sampleMotion(frames: MotionKeyframe[], time: number): MotionKeyframe | null {
  if (!frames.length) return null;
  const ordered = [...frames].sort((a, b) => a.time - b.time);
  if (time <= ordered[0].time) return ordered[0];
  if (time >= ordered[ordered.length - 1].time) return ordered[ordered.length - 1];
  const nextIndex = ordered.findIndex(frame => frame.time >= time);
  const from = ordered[nextIndex - 1], to = ordered[nextIndex];
  const span = Math.max(.0001, to.time - from.time);
  const amount = (time - from.time) / span;
  const ease = amount * amount * (3 - 2 * amount);
  const a = from.rig || { leftArm: 0, rightArm: 0, leftLeg: 0, rightLeg: 0 };
  const b = to.rig || { leftArm: 0, rightArm: 0, leftLeg: 0, rightLeg: 0 };
  return {
    time, x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease,
    scale: from.scale + (to.scale - from.scale) * ease,
    expression: amount < .5 ? from.expression : to.expression,
    pose: amount < .5 ? from.pose : to.pose,
    rig: { leftArm: a.leftArm + (b.leftArm-a.leftArm)*ease, rightArm: a.rightArm + (b.rightArm-a.rightArm)*ease, leftLeg: a.leftLeg + (b.leftLeg-a.leftLeg)*ease, rightLeg: a.rightLeg + (b.rightLeg-a.rightLeg)*ease }
  };
}
