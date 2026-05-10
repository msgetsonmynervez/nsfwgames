================================================================================
  INFLUENCER GAME TEMPLATE — MEDIA TEAM GUIDE
================================================================================

This folder contains all the media files for the game.
Replace the placeholder files here with the influencer's actual content.

You should NEVER need to edit any code. Just swap the files.

--------------------------------------------------------------------------------
FOLDER STRUCTURE
--------------------------------------------------------------------------------

  assets/
  ├── video/      → MP4 background videos (one per scene, optional)
  ├── images/     → JPG/PNG background images and character portraits
  ├── audio/      → MP3 music tracks and sound effects
  └── ui/         → Logo, icon, and other UI graphics

--------------------------------------------------------------------------------
VIDEO FILES  (assets/video/)
--------------------------------------------------------------------------------

Format:  MP4, H.264 codec, AAC audio
Size:    Keep under 50 MB per clip for fast loading
Length:  10–60 seconds, will loop automatically if loop: true in config

Naming example:
  scene_01_beach.mp4
  scene_02_pier.mp4
  scene_bonus_cove.mp4
  scene_ending.mp4

TIP: If a video is missing or fails to load, the game automatically shows
the matching fallback image instead — nothing breaks.

--------------------------------------------------------------------------------
IMAGE FILES  (assets/images/)
--------------------------------------------------------------------------------

Format:  JPG (backgrounds), PNG with transparency (character portraits)
Size:    Background images: 1920×1080px, under 500 KB
         Character portraits: ideally 800–1200px tall, transparent background

Background images (one per scene as video fallback):
  scene_01_beach.jpg
  scene_02_pier.jpg
  ...
  cover.jpg          ← shown on the start/title screen

Character portrait images (shown over the background during scenes):
  character_[name].png
  character_[name]_happy.png
  character_[name]_sad.png
  (name any expression variants you like, then reference them in game-config.js)

--------------------------------------------------------------------------------
AUDIO FILES  (assets/audio/)
--------------------------------------------------------------------------------

Format:  MP3, 128–192 kbps
Size:    Music tracks: under 5 MB recommended
         SFX: under 200 KB

Music tracks (loop in the background during scenes):
  music_summer.mp3       ← upbeat/light mood
  music_tension.mp3      ← dramatic/suspenseful mood
  music_romance.mp3      ← intimate/emotional mood
  music_soft.mp3         ← gentle/quiet mood
  music_credits.mp3      ← ending theme

Sound effects (play once on specific moments):
  sfx_crickets.mp3
  sfx_waves.mp3
  sfx_laugh.mp3
  (add any others and reference them in game-config.js under scene.audio.sfx)

--------------------------------------------------------------------------------
UI FILES  (assets/ui/)
--------------------------------------------------------------------------------

  logo.png    ← influencer logo/watermark (optional, not yet wired in template)
  icon.png    ← browser tab favicon (512×512 recommended)

--------------------------------------------------------------------------------
HOW TO CUSTOMIZE THE GAME
--------------------------------------------------------------------------------

1. SWAP MEDIA:  Drop your files into the folders above, matching the filenames
   listed in game-config.js (scene.background.video, scene.background.image,
   scene.audio.music, etc.)

2. EDIT STORY:  Open game-config.js in a text editor. Change the scene "text"
   fields to your story content. Add, remove, or rename scenes as needed.

3. CHANGE PASSWORDS:  In game-config.js, edit the "passwords" array.
   Set the "code" to whatever you want to share with fans.
   Set "unlocks" to the list of scene IDs that code should open.

4. CHANGE COLORS:  Open theme.css and edit the color values at the top.

5. CHANGE TITLE/BRANDING:  Edit the "branding" section in game-config.js.

That's it — you never need to touch index.html or the js/ folder.

--------------------------------------------------------------------------------
NEED HELP?
--------------------------------------------------------------------------------

Contact the developer who set up this template.

================================================================================
