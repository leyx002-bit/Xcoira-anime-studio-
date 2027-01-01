type CharacterDesign = { name: string; hair: string; hairStyle: string; skin: string; eyes: string; outfit: string; pose: string };
const KEY = "xcoira.character.v1";
const LIBRARY_KEY = "xcoira.character.library.v1";
const defaults: CharacterDesign = { name: "Aiko", hair: "#302344", hairStyle: "long", skin: "#e9b99d", eyes: "#537db8", outfit: "#7658b5", pose: "standing" };
const esc = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

export function createCharacterCreator(): HTMLElement {
  const page = document.createElement("section");
  page.className = "character-creator";
  let design = { ...defaults };
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) design = { ...defaults, ...JSON.parse(saved) as Partial<CharacterDesign> };
  } catch { /* Start with the default design when storage is unavailable. */ }
  page.innerHTML = `
    <div class="creator-preview-panel">
      <div class="creator-panel-head"><div><span class="creator-kicker">LIVE CHARACTER PREVIEW</span><h2 id="character-title"></h2></div><span class="creator-status">● EDITING</span></div>
      <div class="character-stage"><div class="stage-glow"></div><div id="character-art" class="character-art"></div></div>
      <div class="creator-preview-foot"><span>2D CHARACTER · FRONT VIEW</span><span id="character-pose-label">STANDING POSE</span></div>
    </div>
    <aside class="character-controls">
      <div class="creator-panel-head"><div><span class="creator-kicker">DESIGN WORKSHOP</span><h2>Character creator</h2></div></div>
      <label class="creator-field">Character name<input id="character-name" maxlength="28"></label>
      <div class="creator-control-section"><h3>Appearance</h3>
        <label class="creator-field">Hair style<select id="hair-style"><option value="long">Long flowing</option><option value="short">Short cut</option><option value="twin">Twin tails</option></select></label>
        <label class="creator-field">Hair colour<input id="hair-color" type="color"></label>
        <label class="creator-field">Skin tone<input id="skin-color" type="color"></label>
        <label class="creator-field">Eye colour<input id="eye-color" type="color"></label>
      </div>
      <div class="creator-control-section"><h3>Outfit & pose</h3>
        <label class="creator-field">Outfit colour<input id="outfit-color" type="color"></label>
        <label class="creator-field">Pose<select id="character-pose"><option value="standing">Standing</option><option value="action">Action stance</option></select></label>
      </div>
      <label class="creator-field">Saved characters<select id="saved-characters"><option value="">Choose a saved character</option></select></label><div class="creator-actions"><button class="creator-save" id="save-character">Save character</button><button class="creator-reset" id="reset-character">Reset</button></div><div class="creator-actions"><button class="creator-reset" id="export-character">Export SVG</button></div>
      <p class="creator-note" id="creator-message">Your design is stored locally in this browser.</p>
    </aside>`;
  const get = <T extends HTMLElement>(id: string) => page.querySelector<T>("#" + id)!;
  const fields: Array<[string, keyof CharacterDesign]> = [["character-name","name"],["hair-style","hairStyle"],["hair-color","hair"],["skin-color","skin"],["eye-color","eyes"],["outfit-color","outfit"],["character-pose","pose"]];
  const render = () => {
    get<HTMLInputElement>("character-name").value = design.name;
    get<HTMLSelectElement>("hair-style").value = design.hairStyle;
    get<HTMLInputElement>("hair-color").value = design.hair;
    get<HTMLInputElement>("skin-color").value = design.skin;
    get<HTMLInputElement>("eye-color").value = design.eyes;
    get<HTMLInputElement>("outfit-color").value = design.outfit;
    get<HTMLSelectElement>("character-pose").value = design.pose;
    get<HTMLElement>("character-title").textContent = design.name || "Unnamed character";
    get<HTMLElement>("character-pose-label").textContent = design.pose.toUpperCase() + " POSE";
    const hairBack = design.hairStyle === "short" ? '<path d="M104 105 Q91 38 160 36 Q229 38 216 105 L204 128 L116 128Z"/>' : '<path d="M104 110 Q86 30 160 32 Q234 30 216 110 L225 255 Q208 279 193 240 L127 240 Q112 279 95 255Z"/>';
    const tails = design.hairStyle === "twin" ? '<path d="M111 83 Q62 62 68 153 Q72 193 94 181 L119 111Z M209 83 Q258 62 252 153 Q248 193 226 181 L201 111Z"/>' : "";
    const action = design.pose === "action";
    get<HTMLElement>("character-art").innerHTML = `<svg viewBox="0 0 320 430" role="img" aria-label="Anime character preview of ${esc(design.name)}">
      <ellipse cx="160" cy="406" rx="82" ry="13" fill="#10182b" opacity=".22"/>
      <g stroke="#302b42" stroke-width="3" stroke-linejoin="round">
        ${hairBack.replace("<path", '<path fill="' + design.hair + '"')}
        <path d="M125 257 L113 347 L105 397 L143 397 L158 312 L177 397 L215 397 L204 347 L195 257Z" fill="#39415f"/>
        <path d="M111 169 Q91 180 99 226 L116 278 Q160 299 204 278 L221 226 Q229 180 209 169Z" fill="${design.outfit}"/>
        <path d="M126 269 L104 342 L78 365" fill="none" stroke="${design.skin}" stroke-width="18" stroke-linecap="round"/>
        <path d="M194 269 L${action ? "225 318 L250 296" : "216 342 L242 365"}" fill="none" stroke="${design.skin}" stroke-width="18" stroke-linecap="round"/>
        <path d="M142 397 L139 414 L104 414 Q99 407 110 399Z M178 397 L181 414 L216 414 Q221 407 210 399Z" fill="#252b42"/>
        <path d="M137 257 L183 257 L176 283 L144 283Z" fill="#f0d8e7"/>
        <path d="M126 120 Q160 93 194 120 L202 188 Q194 232 160 241 Q126 232 118 188Z" fill="${design.skin}"/>
        <path d="M119 145 Q118 96 160 91 Q202 96 201 145 L192 126 Q160 109 128 128Z" fill="${design.hair}"/>
        <path d="M130 164 Q143 151 153 164 M167 164 Q177 151 190 164" fill="none" stroke="#352b42" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="143" cy="177" rx="7" ry="11" fill="${design.eyes}"/><ellipse cx="177" cy="177" rx="7" ry="11" fill="${design.eyes}"/>
        <circle cx="145" cy="173" r="2.5" fill="white"/><circle cx="179" cy="173" r="2.5" fill="white"/>
        <path d="M154 205 Q160 210 166 205" fill="none" stroke="#a65f68" stroke-width="2" stroke-linecap="round"/>
        <path d="M112 143 Q97 120 111 93 Q120 80 134 83 L128 142Z M208 143 Q223 120 209 93 Q200 80 186 83 L192 142Z" fill="${design.hair}"/>
        ${tails}
      </g></svg>`;
  };
  fields.forEach(([id, key]) => get<HTMLInputElement | HTMLSelectElement>(id).addEventListener("input", event => {
    const target = event.currentTarget as HTMLInputElement | HTMLSelectElement;
    (design as unknown as Record<string,string>)[key] = target.value;
    render();
  }));
  get<HTMLButtonElement>("save-character").addEventListener("click", () => {
    try { localStorage.setItem(KEY, JSON.stringify(design)); get<HTMLElement>("creator-message").textContent = "✓ " + (design.name || "Character") + " saved on this device."; }
    catch { get<HTMLElement>("creator-message").textContent = "Could not save. Check browser storage settings."; }
  });
  get<HTMLButtonElement>("reset-character").addEventListener("click", () => { design = { ...defaults }; render(); get<HTMLElement>("creator-message").textContent = "Default design restored."; });
  const refreshLibrary = () => {
    const select = get<HTMLSelectElement>("saved-characters");
    let library: CharacterDesign[] = [];
    try { library = JSON.parse(localStorage.getItem(LIBRARY_KEY) || "[]") as CharacterDesign[]; } catch { library = []; }
    select.innerHTML = '<option value="">Choose a saved character</option>' + library.map((item, index) => '<option value="' + index + '">' + esc(item.name || "Unnamed character") + '</option>').join("");
  };
  get<HTMLButtonElement>("save-character").addEventListener("click", () => {
    try {
      const library = JSON.parse(localStorage.getItem(LIBRARY_KEY) || "[]") as CharacterDesign[];
      const index = library.findIndex(item => item.name.toLowerCase() === design.name.toLowerCase());
      if (index >= 0) library[index] = { ...design }; else library.push({ ...design });
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
      localStorage.setItem(KEY, JSON.stringify(design));
      window.dispatchEvent(new CustomEvent("xcoira-character-library-updated"));
      get<HTMLElement>("creator-message").textContent = "✓ " + (design.name || "Character") + " saved in your character library.";
      refreshLibrary();
    } catch { get<HTMLElement>("creator-message").textContent = "Could not save. Check browser storage settings."; }
  });
  get<HTMLSelectElement>("saved-characters").addEventListener("change", event => {
    const index = Number((event.currentTarget as HTMLSelectElement).value);
    if (!Number.isInteger(index) || (event.currentTarget as HTMLSelectElement).value === "") return;
    try {
      const library = JSON.parse(localStorage.getItem(LIBRARY_KEY) || "[]") as CharacterDesign[];
      if (library[index]) { design = { ...defaults, ...library[index] }; render(); get<HTMLElement>("creator-message").textContent = "Loaded " + design.name + "."; }
    } catch { get<HTMLElement>("creator-message").textContent = "Could not read the saved character library."; }
  });
  get<HTMLButtonElement>("export-character").addEventListener("click", () => {
    const svg = get<HTMLElement>("character-art").querySelector("svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (design.name.trim() || "xcoira-character").replace(/[^a-z0-9-_]+/gi, "-") + ".svg";
    link.click();
    URL.revokeObjectURL(url);
  });
  refreshLibrary();
  render();
  return page;
}
