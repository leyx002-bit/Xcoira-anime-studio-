import { renderBackground, type BackgroundPreset } from "../scene/background";
import { renderSceneCharacter, type BodyPose, type FacialExpression, type SceneCharacter, type RigPose, DEFAULT_RIG } from "../scene/actor";
import { sampleMotion, type MotionKeyframe } from "../animation/motion";
import { normalizeDialogue, sampleDialogue, type DialogueCue } from "../animation/dialogue";
import { loadAnimationLibrary, saveAnimationClip, type AnimationClip } from "../animation/library";

const DURATION = 10;

export function createWorkspace(): HTMLElement {
  const workspace = document.createElement("section");
  workspace.className = "editor-layout";
  workspace.innerHTML = `
    <section class="canvas-panel">
      <div class="panel-toolbar"><div class="panel-title">SCENE VIEWPORT <span class="live-dot"></span></div><div class="toolbar-actions"><button class="tool-button" data-zoom="-" aria-label="Zoom out">−</button><span class="zoom-value">100%</span><button class="tool-button" data-zoom="+" aria-label="Zoom in">+</button><button class="tool-button" data-zoom="fit">Fit</button></div></div>
      <div class="viewport-wrap"><div class="scene-canvas" role="img" aria-label="Anime environment preview"><div class="scene-background"></div><div class="scene-actor" aria-label="Scene character layer" hidden></div><div class="canvas-hint"><span>✦</span><strong>Your story starts here</strong><small>Add a character or build your first scene.</small></div><span class="canvas-tag">SCENE 01 · 1920 × 1080</span></div></div>
      <div class="canvas-footer"><span><i></i> Scene workspace</span><span>2.5D environment · 16:9</span></div>
    </section>
    <aside class="inspector"><div class="inspector-tabs"><button class="selected">Scene</button><button>Layers</button></div><div class="inspector-content">
      <div class="inspector-heading">Scene properties</div><label>Scene name<input value="Opening scene" aria-label="Scene name"></label><label>Environment<select id="background-preset" aria-label="Choose scene environment"><option value="kingdom">Magical kingdom</option><option value="house">House exterior</option><option value="school">School</option><option value="park">Park</option><option value="beach">Beach</option><option value="market">Market</option><option value="night">Night village</option><option value="inside">House interior</option><option value="classroom">Classroom</option></select></label><div class="section-rule"></div><div class="inspector-heading">Cast & placement</div><label>Saved character<select id="scene-character"><option value="">Select from character library</option></select></label><label>Character scale<input id="actor-scale" type="range" min="50" max="150" value="100" aria-label="Character scale"></label><label>Body pose<select id="actor-pose"><option value="standing">Standing</option><option value="action">Action stance</option><option value="running">Running</option><option value="jumping">Jumping</option></select></label><div class="rig-control-panel"><div class="inspector-heading">Character rig · limb controls</div><label>Left shoulder<input class="rig-slider" data-rig="leftArm" type="range" min="-80" max="80" value="0"></label><label>Right shoulder<input class="rig-slider" data-rig="rightArm" type="range" min="-80" max="80" value="0"></label><label>Left elbow<input class="rig-slider" data-rig="leftElbow" type="range" min="-100" max="100" value="0"></label><label>Right elbow<input class="rig-slider" data-rig="rightElbow" type="range" min="-100" max="100" value="0"></label><label>Left hip<input class="rig-slider" data-rig="leftLeg" type="range" min="-60" max="60" value="0"></label><label>Right hip<input class="rig-slider" data-rig="rightLeg" type="range" min="-60" max="60" value="0"></label><label>Left knee<input class="rig-slider" data-rig="leftKnee" type="range" min="-100" max="100" value="0"></label><label>Right knee<input class="rig-slider" data-rig="rightKnee" type="range" min="-100" max="100" value="0"></label><button class="quick-action" id="reset-rig"><span>↺</span><div><strong>Reset limb rig</strong><small>Return all joints to neutral</small></div></button></div><label>Facial expression<select id="actor-expression"><option value="neutral">Neutral</option><option value="happy">Happy</option><option value="sad">Sad</option><option value="angry">Angry</option><option value="surprised">Surprised</option><option value="blink">Blink</option><option value="talking">Talking</option></select></label><label class="auto-blink-control"><input id="auto-blink" type="checkbox" checked> Automatic blinking during playback</label>
      <div class="section-rule"></div><div class="inspector-heading">Animation library</div><label>Reusable motion<select id="animation-library"><option value="idle">Idle / breathing</option></select></label><button class="quick-action" id="apply-animation"><span>▶</span><div><strong>Apply animation</strong><small>Add this motion at the playhead</small></div></button><label>Save current motion<input id="animation-name" maxlength="32" placeholder="Name this animation"></label><button class="quick-action" id="save-animation"><span>＋</span><div><strong>Save to animation library</strong><small>Reuse this motion on other characters</small></div></button><p class="animation-library-status" id="animation-library-status">Built-in motions are ready to use.</p><button class="quick-action" id="actor-center"><span>◎</span><div><strong>Centre character</strong><small>Reset character placement</small></div></button><div class="section-rule"></div><div class="inspector-heading">Camera depth</div><label>Parallax strength<input id="camera-depth" type="range" min="0" max="100" value="55" aria-label="Parallax strength"></label><button class="quick-action" id="camera-reset"><span>◎</span><div><strong>Reset camera</strong><small>Return to the centre view</small></div></button>
      <div class="section-rule"></div><div class="inspector-heading">Quick start</div>
      <button class="quick-action" data-action="character"><span>＋</span><div><strong>Add character</strong><small>Create an anime character</small></div></button>
      <button class="quick-action" data-action="background"><span>▧</span><div><strong>Background depth</strong><small>Choose a layered environment</small></div></button>
      <div class="coming-note">Set character poses at different moments, then play the scene to preview smooth movement between keyframes.</div>
    </div></aside>
    <section class="timeline-panel"><div class="timeline-header"><div class="panel-title">ANIMATION TIMELINE <span class="timeline-muted">· 24 FPS</span></div><div class="timeline-controls"><button class="tool-button" id="play-timeline" aria-label="Play timeline">▶</button><span id="timeline-time">00:00.00 / 00:10.00</span></div></div>
      <div class="timeline-scrub"><input id="timeline-scrubber" type="range" min="0" max="10" step="0.01" value="0" aria-label="Timeline playhead"><button class="tool-button keyframe-add" id="add-keyframe">＋ Keyframe</button></div>
      <div class="track-label">SCENE TRACKS · CHARACTER MOTION</div><div class="track-ruler"><span>0s</span><span>2s</span><span>4s</span><span>6s</span><span>8s</span><span>10s</span></div>
      <div class="track-row"><span class="track-name">Background</span><div class="track-empty"><span class="track-placeholder">Environment layer</span></div></div>
      <div class="track-row"><span class="track-name">Character</span><div class="track-empty" id="keyframe-track"><span class="track-placeholder">Select a character to animate</span></div></div>
      <div class="track-row"><span class="track-name">Dialogue</span><div class="track-empty" id="dialogue-track"><span class="track-placeholder">Timed dialogue cues appear here</span></div></div>
      <div class="dialogue-editor"><input id="dialogue-text" maxlength="240" placeholder="Type a dialogue line…" aria-label="Dialogue text"><button class="tool-button" id="add-dialogue">＋ Add line</button><span id="dialogue-status">Cue starts at the playhead · 2 seconds</span></div>
      <div class="dialogue-list" id="dialogue-list" aria-live="polite"></div>
    </section>`;
  let zoom = 100;
  const zoomValue = workspace.querySelector<HTMLElement>(".zoom-value");
  const canvas = workspace.querySelector<HTMLElement>(".scene-canvas");
  const sceneBackground = workspace.querySelector<HTMLElement>(".scene-background");
  const picker = workspace.querySelector<HTMLSelectElement>("#background-preset");
  const actor = workspace.querySelector<HTMLElement>(".scene-actor");
  const actorPicker = workspace.querySelector<HTMLSelectElement>("#scene-character");
  const actorScale = workspace.querySelector<HTMLInputElement>("#actor-scale");
  const expressionPicker = workspace.querySelector<HTMLSelectElement>("#actor-expression");
  const posePicker = workspace.querySelector<HTMLSelectElement>("#actor-pose");
  const autoBlink = workspace.querySelector<HTMLInputElement>("#auto-blink");
  const rigSliders = [...workspace.querySelectorAll<HTMLInputElement>(".rig-slider")];
  let currentRig: RigPose = { ...DEFAULT_RIG };
  const animationPicker = workspace.querySelector<HTMLSelectElement>("#animation-library");
  const animationName = workspace.querySelector<HTMLInputElement>("#animation-name");
  const animationStatus = workspace.querySelector<HTMLElement>("#animation-library-status");
  const scrubber = workspace.querySelector<HTMLInputElement>("#timeline-scrubber");
  const timeLabel = workspace.querySelector<HTMLElement>("#timeline-time");
  const keyframeTrack = workspace.querySelector<HTMLElement>("#keyframe-track");
  const dialogueTrack = workspace.querySelector<HTMLElement>("#dialogue-track");
  const dialogueInput = workspace.querySelector<HTMLInputElement>("#dialogue-text");
  const dialogueList = workspace.querySelector<HTMLElement>("#dialogue-list");
  let dialogue: DialogueCue[] = [];
  const playButton = workspace.querySelector<HTMLButtonElement>("#play-timeline");
  let actorX = 50, actorY = 57, actorSize = 100, draggingActor = false;
  let activeCharacter: SceneCharacter | null = null;
  let currentExpression: FacialExpression = "neutral";
  let currentPose: BodyPose = "standing";
  let frames: MotionKeyframe[] = [];
  let activeCharacterName = "";
  const persistMotion = () => { if (!activeCharacterName) return; try { localStorage.setItem("xcoira.motion." + activeCharacterName.toLowerCase(), JSON.stringify(frames)); localStorage.setItem("xcoira.dialogue." + activeCharacterName.toLowerCase(), JSON.stringify(dialogue)); } catch { /* Keep editing even when storage is full. */ } };
  const renderDialogue = () => {
    if (dialogueTrack) { dialogueTrack.querySelectorAll(".dialogue-key").forEach(node => node.remove()); dialogueTrack.querySelector(".track-placeholder")?.remove(); dialogue.forEach((cue, index) => { const marker=document.createElement("button"); marker.type="button"; marker.className="dialogue-key"; marker.style.left=(cue.start/DURATION*100)+"%"; marker.style.width=Math.max(2,(cue.end-cue.start)/DURATION*100)+"%"; marker.title=cue.start.toFixed(2)+"s–"+cue.end.toFixed(2)+"s: "+cue.text; marker.setAttribute("aria-label","Dialogue cue "+(index+1)); marker.addEventListener("click",()=>setPlayhead(cue.start,true)); dialogueTrack.append(marker); }); if (!dialogue.length) dialogueTrack.innerHTML='<span class="track-placeholder">Timed dialogue cues appear here</span>'; }
    if (dialogueList) { dialogueList.innerHTML=""; dialogue.forEach((cue,index)=>{ const item=document.createElement("div"); item.className="dialogue-item"; const copy=document.createElement("span"); copy.textContent=cue.start.toFixed(2)+"s · "+cue.text; const remove=document.createElement("button"); remove.type="button"; remove.textContent="Remove"; remove.addEventListener("click",()=>{dialogue.splice(index,1);persistMotion();renderDialogue();}); item.append(copy,remove); dialogueList.append(item); }); }
  };
  const drawActor = () => { if (actor && activeCharacter) actor.innerHTML = renderSceneCharacter(activeCharacter, currentExpression, currentPose, currentRig); };
  let playhead = 0, playing = false, animationId = 0, lastTick = 0;
  const hint = workspace.querySelector<HTMLElement>(".canvas-hint");
  const depthControl = workspace.querySelector<HTMLInputElement>("#camera-depth");
  let cameraX = 0, cameraY = 0;
  const formatTime = (seconds: number) => "00:" + seconds.toFixed(2).padStart(5, "0");
  const placeActor = () => {
    if (!actor) return;
    actor.style.left = actorX + "%"; actor.style.top = actorY + "%";
    actorSize = Number(actorScale?.value || actorSize);
    actor.style.width = (actorSize * .34) + "%";
  };
  const renderKeyframes = () => {
    if (!keyframeTrack) return;
    keyframeTrack.querySelectorAll(".motion-key").forEach(node => node.remove());
    keyframeTrack.querySelector(".track-placeholder")?.remove();
    frames.forEach((frame, index) => {
      const marker = document.createElement("button");
      marker.className = "motion-key"; marker.type = "button";
      marker.style.left = (frame.time / DURATION * 100) + "%";
      marker.title = "Keyframe at " + frame.time.toFixed(2) + " seconds";
      marker.setAttribute("aria-label", "Go to keyframe " + (index + 1));
      marker.addEventListener("click", () => setPlayhead(frame.time, true));
      keyframeTrack.append(marker);
    });
    if (!frames.length) keyframeTrack.innerHTML = '<span class="track-placeholder">Add a keyframe to begin character motion</span>';
  };
  const setPlayhead = (time: number, apply = true) => {
    playhead = Math.max(0, Math.min(DURATION, time));
    if (scrubber) scrubber.value = String(playhead);
    if (timeLabel) timeLabel.textContent = formatTime(playhead) + " / 00:10.00";
    if (apply && actor && !actor.hidden) {
      const pose = sampleMotion(frames, playhead);
      if (pose) { actorX = pose.x; actorY = pose.y; actorSize = pose.scale; currentExpression = sampleDialogue(dialogue, playhead) ? "talking" : pose.expression || "neutral"; currentPose = pose.pose || "standing"; currentRig = { ...DEFAULT_RIG, ...(pose.rig || {}) }; rigSliders.forEach(input => { input.value = String(currentRig[input.dataset.rig as keyof RigPose] ?? 0); }); if (expressionPicker) expressionPicker.value = currentExpression; if (posePicker) posePicker.value = currentPose; drawActor(); if (actorScale) actorScale.value = String(Math.round(actorSize)); placeActor(); }
    }
  };
  const stopPlayback = () => {
    playing = false; cancelAnimationFrame(animationId);
    if (playButton) { playButton.textContent = "▶"; playButton.setAttribute("aria-label", "Play timeline"); }
  };
  const tick = (now: number) => {
    if (!playing) return;
    if (lastTick) setPlayhead(playhead + (now - lastTick) / 1000, true);
    if (activeCharacter && actor && !actor.hidden) {
      const blinkNow = !!autoBlink?.checked && (now % 3600) < 145;
      const sampled = sampleMotion(frames, playhead);
      const activeLine = sampleDialogue(dialogue, playhead);
      const baseExpression = activeLine ? "talking" : sampled?.expression || "neutral";
      const nextExpression = blinkNow && !activeLine ? "blink" : baseExpression;
      if (currentExpression !== nextExpression) { currentExpression = nextExpression; drawActor(); }
    }
    lastTick = now;
    if (playhead >= DURATION) { stopPlayback(); return; }
    animationId = requestAnimationFrame(tick);
  };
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
    if (draggingActor) return;
    const rect = canvas.getBoundingClientRect();
    cameraX = ((event.clientX - rect.left) / rect.width - .5) * -30;
    cameraY = ((event.clientY - rect.top) / rect.height - .5) * -18;
    applyCamera();
  });
  canvas?.addEventListener("pointerleave", () => { if (!draggingActor) { cameraX = 0; cameraY = 0; applyCamera(); } });
  depthControl?.addEventListener("input", applyCamera);
  workspace.querySelector<HTMLButtonElement>("#camera-reset")?.addEventListener("click", () => {
    cameraX = 0; cameraY = 0; if (depthControl) depthControl.value = "55"; applyCamera();
  });
  const loadCharacterLibrary = () => {
    if (!actorPicker) return;
    let library: SceneCharacter[] = [];
    try { library = JSON.parse(localStorage.getItem("xcoira.character.library.v1") || "[]") as SceneCharacter[]; } catch { library = []; }
    actorPicker.innerHTML = '<option value="">Select from character library</option>' + library.map((item,index) => '<option value="' + index + '">' + String(item.name || "Unnamed character").replace(/[&<>"]/g,"") + '</option>').join("");
    actorPicker.dataset.library = JSON.stringify(library);
  };
  actorPicker?.addEventListener("change", () => {
    let library: SceneCharacter[] = [];
    try { library = JSON.parse(actorPicker.dataset.library || "[]") as SceneCharacter[]; } catch { library = []; }
    const character = library[Number(actorPicker.value)];
    stopPlayback();
    if (!character || !actor) { if (actor) actor.hidden = true; activeCharacter = null; activeCharacterName = ""; frames = []; dialogue = []; renderKeyframes(); renderDialogue(); return; }
    activeCharacter = character;
    currentExpression = "neutral"; currentPose = "standing"; currentRig = { ...DEFAULT_RIG }; rigSliders.forEach(input => input.value = "0"); if (expressionPicker) expressionPicker.value = currentExpression; if (posePicker) posePicker.value = currentPose;
    drawActor(); actor.hidden = false;
    activeCharacterName = character.name || "character";
    actorX = 50; actorY = 57; actorSize = 100; if (actorScale) actorScale.value = "100";
    try { frames = JSON.parse(localStorage.getItem("xcoira.motion." + activeCharacterName.toLowerCase()) || "[]") as MotionKeyframe[]; } catch { frames = []; }
    try { dialogue = normalizeDialogue(JSON.parse(localStorage.getItem("xcoira.dialogue." + activeCharacterName.toLowerCase()) || "[]")); } catch { dialogue = []; }
    renderDialogue();
    if (!frames.length) frames = [{ time: 0, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } }];
    placeActor(); renderKeyframes(); setPlayhead(0);
    if (hint) hint.hidden = true;
  });
  window.addEventListener("xcoira-character-library-updated", loadCharacterLibrary);
  actorScale?.addEventListener("input", () => { actorSize = Number(actorScale.value); placeActor(); });
  posePicker?.addEventListener("change", () => {
    currentPose = posePicker.value as BodyPose;
    drawActor();
    if (!activeCharacter) return;
    const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
    const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
    if (existing >= 0) frames[existing] = next; else frames.push(next);
    frames.sort((a,b) => a.time - b.time); persistMotion(); renderKeyframes();
  });
  expressionPicker?.addEventListener("change", () => {
    currentExpression = expressionPicker.value as FacialExpression;
    drawActor();
    if (!activeCharacter) return;
    const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
    const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
    if (existing >= 0) frames[existing] = next; else frames.push(next);
    frames.sort((a,b) => a.time - b.time); persistMotion(); renderKeyframes();
  });
  rigSliders.forEach(input => input.addEventListener("input", () => {
    const joint = input.dataset.rig as keyof RigPose;
    if (!joint) return;
    currentRig = { ...currentRig, [joint]: Number(input.value) };
    drawActor();
    if (!activeCharacter) return;
    const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
    const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
    if (existing >= 0) frames[existing] = next; else frames.push(next);
    frames.sort((a,b) => a.time - b.time); persistMotion(); renderKeyframes();
  }));
  workspace.querySelector<HTMLButtonElement>("#reset-rig")?.addEventListener("click", () => {
    currentRig = { ...DEFAULT_RIG }; rigSliders.forEach(input => input.value = "0"); drawActor();
    if (!activeCharacter) return;
    const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
    const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
    if (existing >= 0) frames[existing] = next; else frames.push(next);
    frames.sort((a,b) => a.time - b.time); persistMotion(); renderKeyframes();
  });
  workspace.querySelector<HTMLButtonElement>("#actor-center")?.addEventListener("click", () => { actorX = 50; actorY = 57; placeActor(); });
  actor?.addEventListener("pointerdown", event => { if (actor.hidden) return; draggingActor = true; actor.setPointerCapture(event.pointerId); event.preventDefault(); });
  actor?.addEventListener("pointermove", event => {
    if (!draggingActor || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    actorX = Math.max(5,Math.min(95,(event.clientX-rect.left)/rect.width*100));
    actorY = Math.max(12,Math.min(92,(event.clientY-rect.top)/rect.height*100));
    placeActor();
  });
  const finishDrag = () => {
    if (!draggingActor) return;
    draggingActor = false;
    if (frames.length) {
      const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
      const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
      if (existing >= 0) frames[existing] = next; else frames.push(next);
      persistMotion(); renderKeyframes();
    }
  };
  actor?.addEventListener("pointerup", finishDrag);
  actor?.addEventListener("pointercancel", finishDrag);
  workspace.querySelector<HTMLButtonElement>("#add-keyframe")?.addEventListener("click", () => {
    if (!actor || actor.hidden) { window.alert("Choose a saved character before adding motion keyframes."); return; }
    const next: MotionKeyframe = { time: playhead, x: actorX, y: actorY, scale: actorSize, expression: currentExpression, pose: currentPose, rig: { ...currentRig } };
    const existing = frames.findIndex(frame => Math.abs(frame.time - playhead) < .04);
    if (existing >= 0) frames[existing] = next; else frames.push(next);
    frames.sort((a,b) => a.time - b.time); persistMotion(); renderKeyframes();
  });
  workspace.querySelector<HTMLButtonElement>("#add-dialogue")?.addEventListener("click", () => {
    const text = dialogueInput?.value.trim() || "";
    if (!activeCharacter) { window.alert("Choose a saved character before adding dialogue."); return; }
    if (!text) { dialogueInput?.focus(); return; }
    const start = Math.min(9.99, playhead);
    dialogue.push({ start, end: Math.min(DURATION, start + 2), text });
    dialogue = normalizeDialogue(dialogue);
    if (dialogueInput) dialogueInput.value = "";
    persistMotion(); renderDialogue();
  });
  scrubber?.addEventListener("input", () => { stopPlayback(); setPlayhead(Number(scrubber.value)); });
  playButton?.addEventListener("click", () => {
    if (playing) { stopPlayback(); return; }
    if (!actor || actor.hidden || !frames.length) { window.alert("Choose a saved character and add at least one keyframe first."); return; }
    if (playhead >= DURATION) setPlayhead(0);
    playing = true; lastTick = 0; playButton.textContent = "Ⅱ"; playButton.setAttribute("aria-label", "Pause timeline");
    animationId = requestAnimationFrame(tick);
  });
  const refreshAnimationLibrary = () => {
    if (!animationPicker) return;
    const clips = loadAnimationLibrary();
    animationPicker.innerHTML = clips.map(clip => '<option value="' + clip.id.replace(/[^a-z0-9-]/gi, '') + '">' + (clip.custom ? '★ ' : '') + clip.name.replace(/[&<>"']/g, '') + '</option>').join('');
  };
  refreshAnimationLibrary();
  workspace.querySelector<HTMLButtonElement>("#apply-animation")?.addEventListener("click", () => {
    if (!activeCharacter) { window.alert("Choose a saved character before applying an animation."); return; }
    const clip = loadAnimationLibrary().find(item => item.id === animationPicker?.value);
    if (!clip || !clip.frames.length) return;
    const start = playhead;
    const first = clip.frames[0];
    const end = Math.min(DURATION, start + clip.duration);
    const baseX = actorX, baseY = actorY, baseScale = actorSize;
    const retained = frames.filter(frame => frame.time < start - .001 || frame.time > end + .001);
    const inserted = clip.frames.map(frame => ({
      time: Math.min(DURATION, start + frame.time),
      x: Math.max(5, Math.min(95, baseX + frame.x - first.x)),
      y: Math.max(12, Math.min(92, baseY + frame.y - first.y)),
      scale: Math.max(50, Math.min(150, baseScale * frame.scale / (first.scale || 100))),
      expression: frame.expression || "neutral",
      pose: frame.pose || "standing",
      rig: { ...currentRig, ...(frame.rig || {}) }
    }));
    frames = [...retained, ...inserted].sort((a, b) => a.time - b.time);
    persistMotion(); renderKeyframes(); setPlayhead(start);
    if (animationStatus) animationStatus.textContent = "Applied " + clip.name + " to " + activeCharacter.name + ".";
  });
  workspace.querySelector<HTMLButtonElement>("#save-animation")?.addEventListener("click", () => {
    if (!activeCharacter) { window.alert("Choose a saved character before saving an animation."); return; }
    const clip = saveAnimationClip(animationName?.value || "", frames);
    if (!clip) { if (animationStatus) animationStatus.textContent = "Enter a name and create at least two motion keyframes first."; return; }
    refreshAnimationLibrary();
    if (animationPicker) animationPicker.value = clip.id;
    if (animationName) animationName.value = "";
    if (animationStatus) animationStatus.textContent = "Saved " + clip.name + " to your reusable animation library.";
  });
  loadCharacterLibrary();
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
  }));
  return workspace;
}
