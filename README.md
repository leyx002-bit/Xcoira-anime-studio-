# Xcoira-anime-studio-
Original 2D Anime Creation Studio that support prompt 


## Development foundation

The first modular studio shell is being assembled with Vite and TypeScript. It provides a responsive scene viewport, inspector panel, navigation, and timeline layout as the starting point for the editor. The character creator now supports live SVG previews, editable hair/skin/eye/outfit colours, hairstyle and pose choices, a browser-local character library, and SVG export. The studio is still not a complete animation engine; scene composition, keyframe editing, audio, and finished video rendering remain future modules.

### Run locally

```bash
npm install
npm run dev
```

Build with `npm run build`.

The repository's existing MIT license is retained.

### Animation progress

The editor now includes a 10-second, 24 FPS character motion timeline with draggable stage placement, editable position/scale keyframes, smooth interpolation, playback and scrubbing. Keyframes are stored in browser-local storage per character. Facial expression choices (neutral, happy, sad, angry, surprised and blink) can also be set at the playhead and stored as expression keyframes. This is an early 2D motion-preview system, not yet a full skeletal rig, lip-sync, audio, or finished video renderer.


### Body-pose animation

Character motion keyframes now include four editable body poses: standing, action stance, running and jumping. Pose changes are stored with position, scale and facial-expression keyframes and switch at the midpoint between pose keys during playback. These are illustrated pose variants, not skeletal deformation or frame-by-frame hand-drawn animation.


### Dialogue mouth pose

A selectable talking mouth pose is available in the facial-expression controls and can be stored in motion keyframes. It provides a simple open-mouth dialogue pose; timed phoneme lip-sync and audio-driven mouth animation are not implemented yet.


### Automatic blinking

Playback includes an optional automatic blink toggle, enabled by default. When enabled, the character briefly closes their eyes at regular intervals while the authored facial-expression keyframes continue to control the rest of the performance. This is a simple procedural blink preview, not eye-rig deformation.


### Timed dialogue cues

The timeline now supports short dialogue cues for the selected character. Add a line at the current playhead; the cue is previewed with the talking mouth pose for its two-second duration, can be selected from its timeline marker, and can be removed from the cue list. Dialogue cues are saved in browser-local storage per character. This is a timing and mouth-pose preview only: there is no generated voice, audio recording, phoneme analysis, or automatic audio lip-sync yet.


### Reusable animation library

The editor includes reusable built-in motion clips for idle movement, walking, running, jumping, celebrating, and a battle-ready stance. Choose a clip and apply it at the timeline playhead for the selected character. Custom animations can be saved by name from a character's motion keyframes and reused with other saved characters in the same browser. Custom clips are stored locally in browser storage. These presets currently use the studio's illustrated body-pose variants and interpolated position, scale, and expression keyframes; full skeletal rigging and deformable joints are still future work.


### Character limb rig controls

The scene character renderer now exposes eight independently adjustable pivots: left and right shoulders, elbows, hips, and knees. Each joint control can be adjusted in the inspector and stored in motion keyframes; playback interpolates the joint angles between keys. Upper and lower limb segments rotate around fixed pivots in a 2D cutout rig. It does not yet provide bone-weight deformation, inverse kinematics (IK), mesh warping, hand-pose controls, or a full model-sheet rig editor.


### Prompt-to-production director

The AI Director workspace accepts a natural-language animation brief and turns it into a five-beat storyboard with scene purpose, shot direction, action notes, visual prompts, durations, and a 16:9 production summary. Plans can be copied or exported as JSON. This is an offline prompt-planning prototype using local rules, not a connected generative AI model; it does not yet create original artwork, voices, soundtracks, or rendered video. Those capabilities require model serving and a dedicated rendering pipeline.
