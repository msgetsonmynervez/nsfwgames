/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║                        STORY EDITOR                             ║
 * ║  This is the ONLY file you need to edit to create your game.    ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * HOW IT WORKS
 * ────────────
 * The game is a graph of "scenes". Each scene has text, optional
 * media, and a list of choices that each point to another scene ID.
 * The engine reads this file, loads all referenced assets
 * automatically, and handles all rendering.
 *
 * ADDING ASSETS
 * ─────────────
 *  • Images  → assets/images/filename.jpg   (jpg, png, webp)
 *  • Audio   → assets/audio/filename.mp3    (mp3 recommended)
 *  • Video   → assets/video/filename.mp4    (mp4 recommended)
 *
 * Just put the filename (not the full path) in the scene fields below.
 * The engine finds and loads everything referenced here automatically.
 *
 * SCENE TYPES
 * ───────────
 *  "story"   — Default. Shows background + text + choice buttons.
 *  "video"   — Plays a fullscreen video, then moves to `next`.
 *  "ending"  — Like "story" but shows "Play Again" instead of choices.
 *
 * SCENE FIELDS (all except `text` are optional — set to null to skip)
 * ────────────────────────────────────────────────────────────────────
 *  type        "story" | "video" | "ending"     default: "story"
 *  background  Image filename shown behind text.
 *  music       Audio filename — loops until a scene changes it.
 *              Set to null on a scene to KEEP the current music playing.
 *              Use a different filename to crossfade to new music.
 *              Use the special string "stop" to silence the music.
 *  sfx         Audio filename — plays once when the scene loads.
 *  character   Image filename for a portrait shown on the left side.
 *  speaker     Name label shown above the dialog text.
 *  text        The narrative / dialog text for this scene.
 *              Use \n for manual line breaks.
 *  choices     Array of { text, next } objects.
 *              "text" is the button label; "next" is the scene ID.
 *  video       (type:"video" only) Video filename to play.
 *  next        (type:"video" only) Scene ID to go to after video ends.
 *
 * TIPS
 * ────
 *  • Keep text to ~5 lines per scene for best readability.
 *  • Music persists across scenes automatically — only set it when
 *    you want it to CHANGE.
 *  • All scene IDs must be unique strings with no spaces.
 *  • The engine gracefully skips missing assets (no crash).
 */

const STORY = {

  // ─── GAME META ────────────────────────────────────────────────────
  title:           "The Haunted Manor",
  subtitle:        "A Choose Your Own Adventure",
  startScene:      "intro",

  // Optional: image shown on the title screen background.
  // Set to null for the animated default background.
  menuBackground:  null,  // e.g. "title_screen.jpg"


  // ─── VISUAL THEME ─────────────────────────────────────────────────
  // Phaser uses 0xRRGGBB hex numbers for graphic fills/borders.
  // Text fields use CSS "#rrggbb" strings.
  theme: {
    font:             "Georgia, serif",

    // Dialog panel
    dialogBackground: 0x0d0515,   // dark purple-black
    dialogBorder:     0x7a2030,   // deep crimson
    dialogAlpha:      0.93,

    // Choice buttons
    choiceBackground: 0x080010,
    choiceHover:      0x9a2535,

    // Text colors (CSS strings)
    textColor:        "#ddd5cc",  // warm off-white
    speakerColor:     "#cc7070",  // muted red for speaker names
    titleColor:       "#cc7070",  // menu title
    choiceText:       "#ffffff",
  },


  // ─── SCENES ───────────────────────────────────────────────────────
  //
  //  ┌─ QUICK TEMPLATE ─────────────────────────────────────────────┐
  //  │                                                               │
  //  │  scene_id: {                                                  │
  //  │    type:       "story",                                       │
  //  │    background: "bg.jpg",                                      │
  //  │    music:      "ambient.mp3",                                 │
  //  │    sfx:        null,                                          │
  //  │    character:  null,                                          │
  //  │    speaker:    null,                                          │
  //  │    text:       "Your scene text here.",                       │
  //  │    choices: [                                                 │
  //  │      { text: "Choice One", next: "scene_a" },                 │
  //  │      { text: "Choice Two", next: "scene_b" },                 │
  //  │    ]                                                          │
  //  │  },                                                           │
  //  │                                                               │
  //  └───────────────────────────────────────────────────────────────┘

  scenes: {

    // ── OPENING ────────────────────────────────────────────────────
    intro: {
      type:       "story",
      background: "manor_gate.jpg",
      music:      "haunted_ambient.mp3",
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "A storm rages as your car breaks down in front of an old manor. Lightning illuminates its dark silhouette.\n\nYou need shelter. The iron gate creaks open — as if it were expecting you.",
      choices: [
        { text: "Enter through the front gate", next: "front_door" },
        { text: "Look for another way in",      next: "garden_path" },
      ]
    },

    // ── FRONT DOOR ─────────────────────────────────────────────────
    front_door: {
      type:       "story",
      background: "front_door.jpg",
      music:      null,          // null = keep current music playing
      sfx:        "door_creak.mp3",
      character:  "butler.png",
      speaker:    "The Butler",
      text:       "The massive oak door swings open before you can knock. An elderly butler stands in the doorway, his expression unreadable.\n\n\"We've been expecting you,\" he says.",
      choices: [
        { text: "Follow the butler inside",     next: "grand_hall"     },
        { text: "Ask who he was expecting",     next: "butler_question" },
        { text: "Turn and run back to your car",next: "car_return"      },
      ]
    },

    // ── GARDEN PATH ────────────────────────────────────────────────
    garden_path: {
      type:       "story",
      background: "garden.jpg",
      music:      null,
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "You follow a crumbling stone path around the manor. Through the rain you spot a light in a ground-floor window — and a cellar door left ajar.",
      choices: [
        { text: "Peek through the lit window",  next: "window_peek" },
        { text: "Sneak through the cellar door",next: "cellar"      },
        { text: "Go back to the front gate",    next: "intro"       },
      ]
    },

    // ── GRAND HALL ─────────────────────────────────────────────────
    grand_hall: {
      type:       "story",
      background: "grand_hall.jpg",
      music:      "inside_ambient.mp3",
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "The grand hall stretches before you, lit only by flickering candelabras. Stern portraits line the walls. A grand staircase leads to the upper floors.\n\nMusic drifts from a room on your left.",
      choices: [
        { text: "Investigate the music",        next: "music_room"      },
        { text: "Climb the grand staircase",    next: "upper_hall"      },
        { text: "Speak to the butler again",    next: "butler_question" },
      ]
    },

    // ── BUTLER QUESTION ────────────────────────────────────────────
    butler_question: {
      type:       "story",
      background: "front_door.jpg",
      music:      null,
      sfx:        null,
      character:  "butler.png",
      speaker:    "The Butler",
      text:       "\"The manor always knows when a visitor is coming,\" the butler says, his pale eyes meeting yours.\n\n\"Please. Come inside. The storm is only getting worse.\"",
      choices: [
        { text: "Accept the invitation", next: "grand_hall"  },
        { text: "Refuse and stay outside",next: "storm_ending" },
      ]
    },

    // ── CAR RETURN ─────────────────────────────────────────────────
    car_return: {
      type:       "story",
      background: "storm_road.jpg",
      music:      "storm.mp3",
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "You run back toward your car — but the iron gate has swung shut and won't budge no matter how hard you push.\n\nBehind you, the manor door is still open.",
      choices: [
        { text: "Accept your fate and go inside", next: "grand_hall" },
      ]
    },

    // ── WINDOW PEEK ────────────────────────────────────────────────
    window_peek: {
      type:       "story",
      background: "window_outside.jpg",
      music:      null,
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "Through the rain-streaked glass you see a figure hunched over a desk covered in strange symbols and old books. They haven't noticed you yet.",
      choices: [
        { text: "Tap on the window",          next: "scholar_meet"   },
        { text: "Keep watching in silence",   next: "scholar_ritual" },
        { text: "Try the cellar instead",     next: "cellar"         },
      ]
    },

    // ── CELLAR ─────────────────────────────────────────────────────
    cellar: {
      type:       "story",
      background: "cellar.jpg",
      music:      "cellar_ambience.mp3",
      sfx:        "cellar_door.mp3",
      character:  null,
      speaker:    null,
      text:       "The cellar is cold and smells of earth and old wine. Shelves of dusty bottles line the walls. A passage leads deeper underground into darkness.",
      choices: [
        { text: "Follow the underground passage", next: "secret_passage" },
        { text: "Search the wine shelves",        next: "hidden_key"     },
        { text: "Go back outside",                next: "garden_path"    },
      ]
    },

    // ── VIDEO SCENE EXAMPLE ────────────────────────────────────────
    // This scene type plays a fullscreen video, then moves to `next`.
    manor_vision: {
      type:  "video",
      video: "manor_cutscene.mp4",
      music: null,
      sfx:   null,
      next:  "grand_hall",
      // Optional: brief text shown before the video plays.
      text:  "A vision washes over you...",
    },

    // ── STUB SCENES — fill these in! ───────────────────────────────
    music_room: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },
    upper_hall: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },
    scholar_meet: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },
    scholar_ritual: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },
    secret_passage: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },
    hidden_key: {
      type: "story", background: null, music: null, sfx: null,
      character: null, speaker: null,
      text: "[TODO: Add your scene content here]",
      choices: [{ text: "Continue", next: "grand_hall" }]
    },

    // ── ENDINGS ────────────────────────────────────────────────────
    good_ending: {
      type:       "ending",
      background: "sunrise.jpg",
      music:      "triumph.mp3",
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "As dawn breaks over the manor you emerge with the truth — and with it, freedom for those trapped here for so long.\n\nYou solved the mystery.\n\n★  GOOD ENDING  ★",
      choices:    []
    },

    storm_ending: {
      type:       "ending",
      background: "storm_road.jpg",
      music:      "storm.mp3",
      sfx:        null,
      character:  null,
      speaker:    null,
      text:       "You wait out the storm by your car. Hours pass. The rain never stops.\n\nIn the morning, they find your car — but not you.\n\n★  THE END  ★",
      choices:    []
    },

  } // end scenes
};
