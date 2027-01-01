export interface SceneCharacter {
  name: string; hair?: string; hairStyle?: string; skin?: string; eyes?: string; outfit?: string; pose?: string;
}
export type FacialExpression = "neutral" | "happy" | "sad" | "angry" | "surprised" | "blink" | "talking";
export type BodyPose = "standing" | "action" | "running" | "jumping";
export interface RigPose {
  leftArm: number;
  rightArm: number;
  leftLeg: number;
  rightLeg: number;
}
export const DEFAULT_RIG: RigPose = { leftArm: 0, rightArm: 0, leftLeg: 0, rightLeg: 0 };
const color = (value: unknown, fallback: string) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
const safe = (value: string) => value.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c] ?? c);
const angle = (value: number, limit = 85) => Math.max(-limit, Math.min(limit, Number.isFinite(value) ? value : 0));
export function renderSceneCharacter(c: SceneCharacter, expression: FacialExpression = "neutral", bodyPose: BodyPose = c.pose === "action" ? "action" : "standing", rig: RigPose = DEFAULT_RIG): string {
 const hair=color(c.hair,"#302344"), skin=color(c.skin,"#e9b99d"), eyes=color(c.eyes,"#537db8"), outfit=color(c.outfit,"#7658b5");
 const back=c.hairStyle==="short" ? '<path d="M64 92 Q55 25 120 24 Q185 25 176 92 L165 112 H75Z"/>' : '<path d="M65 92 Q50 20 120 20 Q190 20 175 92 L184 235 Q165 258 151 224 L89 224 Q75 258 56 235Z"/>';
 const tails=c.hairStyle==="twin" ? '<path d="M80 89 Q42 66 45 144 Q49 177 66 166 L88 116Z M160 89 Q198 66 195 144 Q191 177 174 166 L152 116Z"/>' : "";
 const arm=bodyPose==="action" ? "183 288 L203 265" : bodyPose==="running" ? "183 288 L207 300" : bodyPose==="jumping" ? "183 288 L204 246" : "175 306 L192 328";
 const leftArm=bodyPose==="running" ? "82 245 L62 270 L48 251" : bodyPose==="jumping" ? "82 245 L63 222 L48 202" : "82 245 L65 306 L48 328";
 const poseRig: RigPose = bodyPose==="running" ? { leftArm: 24, rightArm: -24, leftLeg: -28, rightLeg: 28 } : bodyPose==="jumping" ? { leftArm: -32, rightArm: 32, leftLeg: -18, rightLeg: 18 } : bodyPose==="action" ? { leftArm: 18, rightArm: -28, leftLeg: -12, rightLeg: 12 } : DEFAULT_RIG;
 const rigAngle = (joint: keyof RigPose) => angle((rig[joint] || 0) + poseRig[joint]);
 const legs=bodyPose==="running" ? '<path d="M87 232 L76 304 L43 338 L61 350 L112 321 L120 285 L142 319 L178 333 L190 317 L160 286 L153 232Z" fill="#39415f"/>' : bodyPose==="jumping" ? '<path d="M87 232 L78 300 L48 319 L63 335 L112 315 L120 285 L136 315 L177 300 L188 316 L160 337 L153 232Z" fill="#39415f"/>' : bodyPose==="action" ? '<path d="M87 232 L80 300 L66 365 L98 367 L120 285 L139 365 L172 367 L155 300 L153 232Z" fill="#39415f"/>' : '<path d="M87 232 L78 320 L72 367 L104 367 L120 285 L136 367 L168 367 L162 320 L153 232Z" fill="#39415f"/>';
 const eyeShape=expression==="blink" ? '<path d="M94 157 Q103 164 112 157 M128 157 Q137 164 146 157" fill="none" stroke="#352b42" stroke-width="4" stroke-linecap="round"/>' : expression==="surprised" ? '<ellipse cx="103" cy="157" rx="7" ry="12" fill="'+eyes+'"/><ellipse cx="137" cy="157" rx="7" ry="12" fill="'+eyes+'"/><circle cx="105" cy="154" r="2" fill="white"/><circle cx="139" cy="154" r="2" fill="white"/>' : '<ellipse cx="103" cy="157" rx="6" ry="9" fill="'+eyes+'"/><ellipse cx="137" cy="157" rx="6" ry="9" fill="'+eyes+'"/><circle cx="105" cy="154" r="2" fill="white"/><circle cx="139" cy="154" r="2" fill="white"/>';
 const brows=expression==="angry" ? '<path d="M93 142 L112 148 M128 148 L147 142" fill="none" stroke="#352b42" stroke-width="4" stroke-linecap="round"/>' : expression==="sad" ? '<path d="M94 143 L112 140 M128 140 L146 143" fill="none" stroke="#352b42" stroke-width="3" stroke-linecap="round"/>' : '<path d="M93 145 Q104 135 112 145 M128 145 Q136 135 147 145" fill="none" stroke="#352b42" stroke-width="3.5" stroke-linecap="round"/>';
 const mouth=expression==="happy" ? '<path d="M108 181 Q120 198 132 181 Q120 207 108 181Z" fill="#9c4f60" stroke="#a65f68" stroke-width="1.5"/>' : expression==="sad" ? '<path d="M108 191 Q120 179 132 191" fill="none" stroke="#a65f68" stroke-width="2.5" stroke-linecap="round"/>' : expression==="angry" ? '<path d="M110 190 Q120 184 130 190" fill="none" stroke="#8d3e4b" stroke-width="3" stroke-linecap="round"/>' : expression==="surprised" ? '<ellipse cx="120" cy="188" rx="5" ry="8" fill="#8d3e4b"/>' : expression==="talking" ? '<ellipse cx="120" cy="188" rx="8" ry="10" fill="#8d3e4b" stroke="#a65f68" stroke-width="1.5"/>' : '<path d="M114 183 Q120 188 126 183" fill="none" stroke="#a65f68" stroke-width="2" stroke-linecap="round"/>';
 return `<svg viewBox="0 0 240 390" role="img" aria-label="${safe(c.name||"Anime character")} — ${expression} expression"><ellipse cx="120" cy="377" rx="64" ry="10" fill="#10182b" opacity=".3"/><g stroke="#302b42" stroke-width="3" stroke-linejoin="round">
 ${back.replace("<path",'<path fill="'+hair+'"')}
 <g class="rig-legs"><g class="rig-left-leg" transform="rotate(${rigAngle("leftLeg")} 104 244)"><path d="M87 232 L78 320 L72 367 L104 367 L120 285Z" fill="#39415f"/><path d="M104 367 L101 381 H73 Q69 374 81 367Z" fill="#252b42"/></g><g class="rig-right-leg" transform="rotate(${rigAngle("rightLeg")} 136 244)"><path d="M120 285 L136 367 L168 367 L162 320 L153 232Z" fill="#39415f"/><path d="M136 367 L139 381 H167 Q171 374 159 367Z" fill="#252b42"/></g>${bodyPose!=="standing" ? '<path d="'+(bodyPose==="running"?"M87 232 L76 304 L43 338 L61 350 L112 321 L120 285 L142 319 L178 333 L190 317 L160 286 L153 232Z":bodyPose==="jumping"?"M87 232 L78 300 L48 319 L63 335 L112 315 L120 285 L136 315 L177 300 L188 316 L160 337 L153 232Z":"M87 232 L80 300 L66 365 L98 367 L120 285 L139 365 L172 367 L155 300 L153 232Z")+'" fill="#39415f" opacity=".01"/>' : ""}</g>
 <path d="M77 155 Q62 164 68 210 L83 251 Q120 270 157 251 L172 210 Q178 164 163 155Z" fill="${outfit}"/>
 <g class="rig-left-arm" transform="rotate(${rigAngle("leftArm")} 82 245)"><path d="M${leftArm}" fill="none" stroke="${skin}" stroke-width="15" stroke-linecap="round"/></g>
 <g class="rig-right-arm" transform="rotate(${rigAngle("rightArm")} 158 245)"><path d="M158 245 L${arm}" fill="none" stroke="${skin}" stroke-width="15" stroke-linecap="round"/></g>
 <path d="M91 105 Q120 82 149 105 L156 170 Q150 211 120 219 Q90 211 84 170Z" fill="${skin}"/><path d="M83 130 Q82 78 120 77 Q158 78 157 130 L148 112 Q120 96 92 112Z" fill="${hair}"/>${brows}${eyeShape}${mouth}<path d="M83 130 Q69 109 82 84 Q90 70 102 75 L97 130Z M157 130 Q171 109 158 84 Q150 70 138 75 L143 130Z" fill="${hair}"/>${tails}</g></svg>`;
}
