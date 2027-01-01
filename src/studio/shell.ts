import { createWorkspace } from "./workspace";
import { createCharacterCreator } from "../characters/creator";
import { createAIDirector } from "./ai-director";
import { loadProject, saveProject } from "../core/project";

const iconPaths: Record<string, string> = {
  studio: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h18M9 21V9"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1v2Z"/>',
  spark: '<path d="m12 3 2 6 6 3-6 2-2 6-2-6-6-2 6-3 2-6Z"/>'
};
const icon = (name: string) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (iconPaths[name] ?? "") + '</svg>';

export function createStudioShell(): HTMLElement {
  const shell = document.createElement("main");
  shell.className = "studio-shell";
  const project = loadProject();
  shell.innerHTML = `
    <aside class="sidebar">
      <a class="brand" href="#" aria-label="XCOIRA home"><span class="brand-mark">X</span><span>XCOIRA<small>ANIME STUDIO</small></span></a>
      <div class="workspace-label">WORKSPACE</div>
      <nav class="main-nav" aria-label="Main navigation">
        <button class="nav-item" data-view="director">${icon("spark")}<span>AI Director</span></button>
        <button class="nav-item active" data-view="editor">${icon("studio")}<span>Studio editor</span></button>
        <button class="nav-item" data-view="characters">${icon("people")}<span>Characters</span></button>
        <button class="nav-item" data-view="projects">${icon("folder")}<span>Projects</span></button>
      </nav>
      <div class="sidebar-bottom"><button class="nav-item" data-view="settings">${icon("settings")}<span>Settings</span></button><div class="profile"><div class="avatar">X</div><div><strong>Creator workspace</strong><small>Local project</small></div></div></div>
    </aside>
    <section class="studio-main">
      <header class="topbar"><div class="breadcrumb">Workspace <span>/</span> <strong>${project.name}</strong></div><div class="top-actions"><span class="save-state">Workspace ready</span><button class="button button-quiet" id="save-project">Save project</button><button class="button button-primary" id="export-project">Export</button></div></header>
      <div class="page-heading"><div><div class="eyebrow">YOUR CREATIVE SPACE</div><h1>Studio editor</h1><p>Build your world, shape your characters, and bring every scene to life.</p></div><div class="heading-chip">${icon("spark")} 2D ANIMATION WORKSPACE</div></div>
      <div class="workspace-host"></div>
    </section>`;
  const host = shell.querySelector<HTMLElement>(".workspace-host")!;
  const workspace = createWorkspace();
  host.append(workspace);
  const views: Record<string, [string, string]> = {
    director: ["AI Director", "Describe your idea and build an anime production plan."],
    editor: ["Studio editor", "Build your world, shape your characters, and bring every scene to life."],
    characters: ["Characters", "Design and save original 2D anime characters."],
    projects: ["Projects", "Your local production projects."],
    settings: ["Settings", "Workspace preferences will be available in a future milestone."]
  };
  const showView = (view: string) => {
    shell.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", (item as HTMLButtonElement).dataset.view === view));
    const [heading, description] = views[view] ?? views.editor;
    shell.querySelector("h1")!.textContent = heading;
    shell.querySelector(".page-heading p")!.textContent = description;
    host.replaceChildren(view === "editor" ? workspace : view === "director" ? createAIDirector() : view === "characters" ? createCharacterCreator() : Object.assign(document.createElement("div"), { className: "empty-module", textContent: view === "projects" ? "Project library is coming in the next milestone." : "Workspace settings are coming in the next milestone." }));
  };
  shell.querySelectorAll<HTMLButtonElement>(".nav-item").forEach(button => button.addEventListener("click", () => showView(button.dataset.view ?? "editor")));
  shell.addEventListener("xcoira-open-characters", () => showView("characters"));
  shell.querySelector<HTMLButtonElement>("#save-project")?.addEventListener("click", () => {
    try {
      saveProject(project);
      const state = shell.querySelector<HTMLElement>(".save-state");
      if (state) state.textContent = "Saved in this browser";
    } catch {
      window.alert("XCOIRA could not save to this browser. Check your browser storage settings.");
    }
  });
  shell.querySelector<HTMLButtonElement>("#export-project")?.addEventListener("click", () => window.alert("Video export is planned for a later milestone. This foundation release does not export finished video yet."));
  return shell;
}