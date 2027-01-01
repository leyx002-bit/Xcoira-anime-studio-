export interface DialogueCue {
  start: number;
  end: number;
  text: string;
}

export function sampleDialogue(cues: DialogueCue[], time: number): DialogueCue | null {
  return cues.find(cue => time >= cue.start && time < cue.end) ?? null;
}

export function normalizeDialogue(value: unknown): DialogueCue[] {
  if (!Array.isArray(value)) return [];
  return value.filter((cue): cue is DialogueCue => !!cue && typeof cue === "object" && Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.start >= 0 && cue.end > cue.start && cue.end <= 10 && typeof cue.text === "string" && cue.text.trim().length > 0).map(cue => ({ start: cue.start, end: cue.end, text: cue.text.trim().slice(0, 240) })).sort((a, b) => a.start - b.start);
}
