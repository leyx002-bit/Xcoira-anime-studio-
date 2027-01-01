import { renderBackground, type BackgroundPreset } from "../scene/background";

export function createWorkspace(): HTMLElement {
  const workspace = document.createElement("section");
  workspace.className = "editor-layout";
  workspace.innerHTML = `
    <section class="canvas-panel">
      <div class="panel-toolbar"><div class="panel-title">SCENE VIEWPORT <span class="live-dot"></span></div><div class="toolbar-actions"><button class="tool-button" data-zoom="-" aria-label="Zoom out">−</button><span class="zoom-value">100%</span><button class="tool-button" data-zoom="+" aria-label="Zoom in">+</button><button class="tool-button" data-zoom="fit">Fit</button></div></div>
      <div class="viewport-wrap"><div class="scene-canvas" role="img" aria-label="Anime environment preview"><div class="scene-background"></div><div class="canvas-hint"><span>✦</span><strong>Your story starts here</strong><small>Add a character or build your first scene.</small></div><span class="canvas-tag">SCENE 01 · 1920 × 1080</span></div></div>
      <div class="canvas-footer"><span><i></i> Scene workspace</span><span>2.5D environment · 16:9</span></div>
    </section>
    <aside class="inspector"><div class="inspector-tabs"><button class="selected">Scene</button><button>Layers</button></div><div class="inspector-content">
      <div class="inspector-heading">Scene properties</div><label>Scene name<input value="Opening scene" aria-label="Scene name"></label><label>Environment<select id="background-preset" aria-label="Choose scene environment"><option value="kingdom">Magical kingdom</option><option value="house">House exterior</option><option value="school">School</option><option value="park">Park</option><option value="beach">Beach</option><option value="market">Market</option><option value="night">Night village</option><option value="inside">House interior</option><option value="classroom">Classroom</option></select></label><div class="section-rule"></div><div class="inspector-heading">Camera depth</div><label>Parallax strength<input id="camera-depth" type="range" min="0" max="100" value="55" aria-label="Parallax strength"></label><button class="quick-action" id="camera-reset"><span>◎</span><div><strong>Reset camera</strong><small>Return to the centre view</small></div></button>
      <div class="section-rule"></div><div class="inspector-heading">Quick start</div>
      <button class="quick-action" data-action="character"><span>＋</span><div><strong>Add character</strong><small>Create an anime character</small></div></button>
      <button class="quick-action" data-action="background"><span>▧</span><div><strong>Background depth</strong><small>Choose a layered environment</small></div></button>
      <button class="quick-action" data-action="timeline"><span>◷</span><div><strong>Open timeline</strong><small>Prepare animation tracks</small></div></button>
      <div class="coming-note">Layered illustrated environments with depth, atmospheric lighting and perspective. Camera movement and animated parallax are next.</div>
    </div></aside>
    <section class="timeline-panel"><div class="timeline-header"><div class="panel-title">TIMELINE <span class="timeline-muted">· 24 FPS</span></div><div class="timeline-controls"><button class="tool-button" id="play-timeline" aria-label="Play timeline">▶</button><span>00:00 / 00:10</span></div></div>
      <div class="track-label">SCENE TRACKS</div><div class="track-ruler"><span>0s</span><span>2s</span><span>4s</span><span>6s</span><span>8s</span><span>10s</span></div>
      <div class="track-row"><span class="track-name">Background</span><div class="track-empty"><span class="track-placeholder">Environment layer</span></div></div>
      <div class="track-row"><span class="track-name">Characters</span><div class="track-empty"></div></div><div class="track-row"><span class="track-name">Camera</span><div class="track-empty"></div></div>
    </section>`;
  let zoom = 100;
  const zoomValue = workspace.querySelector<HTMLElement>(".zoom-value");
  const canvas = workspace.querySelector<HTMLElement>(".scene-canvas");
  const sceneBackground = workspace.querySelector<HTMLElement>(".scene-background");
  const picker = workspace.querySelector<HTMLSelectElement>("#background-preset");
  const hint = workspace.querySelector<HTMLElement>(".canvas-hint");
  const depthControl = workspace.querySelector<HTMLInputElement>("#camera-depth");
  let cameraX = 0;
  let cameraY = 0;
  const applyCamera = () => {
    const strength = Number(depthControl?.value ?? 55) / 100;
    if (!sceneBackground) return;
    sceneBackground.style.setProperty("--far-x", `${cameraX * strength * .2}px`);
    sceneBackground.style.setProperty("--far-y", `${cameraY * strength * .2}px`);
    sceneBackground.style.setProperty("--mid-x", `${cameraX * strength * .55}px`);
    sceneBackground.style.setProperty("--mid-y", `${cameraY * strength * .55}px`);
    sceneBackground.style.setProperty("--near-x", `${cameraX * strength * 1.15}px`);
    sceneBackground.style.setProperty("--near-y", `${cameraY * strength * 1.15}px`);
  };
  canvas?.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    cameraX = ((event.clientX - rect.left) / rect.width - .5) * -30;
    cameraY = ((event.clientY - rect.top) / rect.height - .5) * -18;
    applyCamera();
  });
  canvas?.addEventListener("pointerleave", () => { cameraX = 0; cameraY = 0; applyCamera(); });
  depthControl?.addEventListener("input", applyCamera);
  workspace.querySelector<HTMLButtonElement>("#camera-reset")?.addEventListener("click", () => {
    cameraX = 0; cameraY = 0; if (depthControl) depthControl.value = "55"; applyCamera();
  });
  const applyBackground = (preset: BackgroundPreset) => {
    if (sceneBackground) sceneBackground.innerHTML = renderBackground(preset);
    if (canvas) canvas.setAttribute("aria-label", preset + " anime environment preview");
    if (hint) hint.hidden = true;
    applyCamera();
  };
  picker?.addEventListener("change", () => applyBackground(picker.value as BackgroundPreset));
  applyBackground("kingdom");
  workspace.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach(button => button.addEventListener("click", () => {
    const value = button.dataset.zoom;
    zoom = value === "fit" ? 100 : Math.max(50, Math.min(150, zoom + (value === "+" ? 10 : -10)));
    if (zoomValue) zoomValue.textContent = zoom + "%";
    if (canvas) canvas.style.transform = "scale(" + zoom / 100 + ")";
  }));
  workspace.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.action === "character") workspace.dispatchEvent(new CustomEvent("xcoira-open-characters", { bubbles: true }));
    else if (button.dataset.action === "background") picker?.focus();
    else window.alert("Timeline tools are planned for a later XCOIRA milestone.");
  }));
  workspace.querySelector<HTMLButtonElement>("#play-timeline")?.addEventListener("click", event => {
    const button = event.currentTarget as HTMLButtonElement;
    button.textContent = button.textContent === "▶" ? "Ⅱ" : "▶";
  });
  return workspace;
}
