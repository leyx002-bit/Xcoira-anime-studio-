export interface XcoiraScene {
  id: string;
  name: string;
  background: string;
  durationSeconds: number;
}

export interface XcoiraProject {
  schemaVersion: 1;
  id: string;
  name: string;
  frameRate: 24;
  width: 1920;
  height: 1080;
  scenes: XcoiraScene[];
  updatedAt: string;
}

const STORAGE_KEY = "xcoira.project.v1";

export function createDefaultProject(): XcoiraProject {
  return {
    schemaVersion: 1,
    id: "xcoira-first-project",
    name: "Untitled anime",
    frameRate: 24,
    width: 1920,
    height: 1080,
    scenes: [{ id: "scene-01", name: "Opening scene", background: "dreamscape", durationSeconds: 10 }],
    updatedAt: new Date().toISOString()
  };
}

export function saveProject(project: XcoiraProject): void {
  const snapshot: XcoiraProject = { ...project, updatedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function loadProject(): XcoiraProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProject();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && "schemaVersion" in parsed && parsed.schemaVersion === 1) {
      return parsed as XcoiraProject;
    }
  } catch {
    // Invalid or unavailable browser storage falls back to a fresh project.
  }
  return createDefaultProject();
}
