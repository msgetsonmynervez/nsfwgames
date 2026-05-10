/*
 * game-config.js — THE influencer customization file
 *
 * HOW TO USE THIS FILE
 * ────────────────────
 * 1. Edit the "branding" section with the influencer's name and game details.
 * 2. Edit the "characters" section — up to 4 characters, or set [] to hide bars.
 * 3. Edit the "passwords" section — one entry per chapter/unlock.
 *    Give each code to fans however you like (social post, merch, live stream…).
 * 4. Edit the "scenes" array — each scene is one moment in the story.
 *    Drop your media files into the assets/ folder and update the paths here.
 *
 * MEDIA FILES GO IN:
 *   assets/video/   — .mp4 background videos
 *   assets/images/  — .jpg/.png fallback images and character portraits
 *   assets/audio/   — .mp3 music tracks and sound effects
 *
 * See assets/README.txt for the full media checklist.
 */

window.GAME_CONFIG = {

    /* ── Branding ──────────────────────────────────────────────────────────── */
    branding: {
        gameTitle:       "The Summer I Turned Pretty",
        gameSubtitle:    "An Interactive Romance Story",
        influencerName:  "Your Name Here",
        coverImage:      "assets/images/cover.jpg",
        metaDescription: "A choose-your-own-adventure romance experience.",
        gaTrackingId:    "",          // leave blank to disable Google Analytics
        otherGamesUrl:   "",          // URL for "More Games" button (leave blank to hide)
    },

    /* ── Characters (relationship bars) ───────────────────────────────────── */
    // Set to [] to hide the tracker panel entirely.
    // colorClass must be one of: "bar-a", "bar-b", "bar-c", "bar-d"
    characters: [
        { id: "char_conrad",   label: "Conrad",   colorClass: "bar-b" },
        { id: "char_jeremiah", label: "Jeremiah", colorClass: "bar-a" },
    ],

    /* ── Passwords ─────────────────────────────────────────────────────────── */
    // Each password unlocks a list of scene IDs.
    // Fans enter the code in the password modal when they reach a locked scene.
    // Codes are case-insensitive. Give them to fans however you choose.
    passwords: [
        {
            code:    "SUMMER2026",
            label:   "Chapter 2 — The Beach House",
            unlocks: ["beach_house_arrival", "pier_night", "beach_house_morning"],
        },
        {
            code:    "SUPERFAN",
            label:   "Bonus Chapter — Secret Cove",
            unlocks: ["secret_cove", "secret_cove_ending"],
        },
    ],

    /* ── Scenes ────────────────────────────────────────────────────────────── */
    // The game starts at scenes[0].
    // passwordRequired: null  → free scene, anyone can view
    // passwordRequired: "CODE" → player must have entered that code first
    scenes: [

        /* ─── FREE CHAPTER 1 ─────────────────────────────────────────────── */

        {
            id: "beach_arrival",
            passwordRequired: null,
            background: {
                video: "assets/video/scene_01_beach.mp4",   // null to skip video
                image: "assets/images/scene_01_beach.jpg",  // shown if video missing
                loop:  true,
            },
            audio: {
                music:  "assets/audio/music_summer.mp3",
                sfx:    null,
                loop:   true,
                fadeMs: 1500,
            },
            overlay: {
                image:    "assets/images/character_sarah.png",
                position: "bottom-right",   // bottom-right | bottom-left | center
            },
            text: "The sun hangs low over Cousins Beach. You step off the bus, squinting at the familiar shoreline. Conrad is already there, leaning against his car, pretending not to notice you.",
            choices: [
                {
                    id:        "ch_wave",
                    label:     "Wave and give him your best smile",
                    effects:   { char_conrad: 10 },
                    sfx:       null,
                    nextScene: "beach_chat_wave",
                },
                {
                    id:        "ch_ignore",
                    label:     "Walk past without looking",
                    effects:   { char_conrad: -5, char_jeremiah: 5 },
                    sfx:       null,
                    nextScene: "beach_chat_ignore",
                },
            ],
        },

        {
            id: "beach_chat_wave",
            passwordRequired: null,
            background: {
                video: "assets/video/scene_01_beach.mp4",
                image: "assets/images/scene_01_beach.jpg",
                loop:  true,
            },
            audio: {
                music:  null,     // null = keep current track playing
                sfx:    null,
                loop:   true,
                fadeMs: null,
            },
            overlay: {
                image:    "assets/images/character_sarah_happy.png",
                position: "bottom-right",
            },
            text: "Conrad's expression cracks into a reluctant half-smile. \"You look…\" he starts, then shakes his head. \"You're late.\" Jeremiah jogs up from behind and slings an arm around your shoulders.",
            choices: [
                {
                    id:        "ch_tease_conrad",
                    label:     "\"Were you waiting for me, Conrad?\"",
                    effects:   { char_conrad: 10, char_jeremiah: 5 },
                    sfx:       null,
                    nextScene: "first_summer_night",
                },
                {
                    id:        "ch_greet_jeremiah",
                    label:     "Turn and hug Jeremiah first",
                    effects:   { char_jeremiah: 15 },
                    sfx:       null,
                    nextScene: "first_summer_night",
                },
            ],
        },

        {
            id: "beach_chat_ignore",
            passwordRequired: null,
            background: {
                video: null,
                image: "assets/images/scene_02_pier.jpg",
                loop:  false,
            },
            audio: {
                music:  "assets/audio/music_tension.mp3",
                sfx:    null,
                loop:   true,
                fadeMs: 2000,
            },
            overlay: null,
            text: "Jeremiah catches up with you on the path. \"Really going to ignore him the whole summer?\" He's grinning. You roll your eyes but can't quite hide your own smile.",
            choices: [
                {
                    id:        "ch_play_it_cool",
                    label:     "\"I don't know what you mean.\"",
                    effects:   { char_jeremiah: 10 },
                    sfx:       null,
                    nextScene: "first_summer_night",
                },
                {
                    id:        "ch_confess",
                    label:     "\"Okay, fine. I still feel something.\"",
                    effects:   { char_jeremiah: 15, char_conrad: 5 },
                    sfx:       null,
                    nextScene: "first_summer_night",
                },
            ],
        },

        {
            id: "first_summer_night",
            passwordRequired: null,
            background: {
                video: "assets/video/scene_03_bonfire.mp4",
                image: "assets/images/scene_03_bonfire.jpg",
                loop:  true,
            },
            audio: {
                music:  "assets/audio/music_summer.mp3",
                sfx:    "assets/audio/sfx_crickets.mp3",
                loop:   true,
                fadeMs: 1500,
            },
            overlay: null,
            text: "The bonfire crackles on the beach. The whole summer stretches out ahead of you — full of possibility, full of danger. Someone is going to get hurt. You're just not sure who yet.\n\n[Chapter 2 requires a password — get it from the creator's Instagram story!]",
            choices: [
                {
                    id:        "ch_continue_ch2",
                    label:     "Continue to Chapter 2 »",
                    effects:   {},
                    sfx:       null,
                    nextScene: "beach_house_arrival",
                },
            ],
        },

        /* ─── PASSWORD-LOCKED CHAPTER 2 ──────────────────────────────────── */

        {
            id: "beach_house_arrival",
            passwordRequired: "SUMMER2026",
            background: {
                video: "assets/video/scene_04_house.mp4",
                image: "assets/images/scene_04_house.jpg",
                loop:  true,
            },
            audio: {
                music:  "assets/audio/music_romance.mp3",
                sfx:    null,
                loop:   true,
                fadeMs: 2000,
            },
            overlay: {
                image:    "assets/images/character_sarah.png",
                position: "bottom-left",
            },
            text: "The beach house smells exactly like you remembered: sunscreen, salt air, and something warm baking in the kitchen. You drop your bag at the foot of the stairs — and nearly walk straight into Conrad.",
            choices: [
                {
                    id:        "ch_close_moment",
                    label:     "Don't move. Hold his gaze.",
                    effects:   { char_conrad: 20 },
                    sfx:       null,
                    nextScene: "pier_night",
                },
                {
                    id:        "ch_step_back",
                    label:     "Step back and laugh it off",
                    effects:   { char_jeremiah: 10 },
                    sfx:       null,
                    nextScene: "pier_night",
                },
            ],
        },

        {
            id: "pier_night",
            passwordRequired: "SUMMER2026",
            background: {
                video: "assets/video/scene_05_pier.mp4",
                image: "assets/images/scene_05_pier.jpg",
                loop:  true,
            },
            audio: {
                music:  "assets/audio/music_romance.mp3",
                sfx:    null,
                loop:   true,
                fadeMs: null,
            },
            overlay: null,
            text: "Late. The pier stretches out over black water. Conrad is already sitting at the end, feet dangling. He doesn't look surprised to see you.",
            choices: [
                {
                    id:        "ch_sit_close",
                    label:     "Sit close enough that your shoulders touch",
                    effects:   { char_conrad: 15 },
                    sfx:       null,
                    nextScene: "beach_house_morning",
                },
                {
                    id:        "ch_sit_far",
                    label:     "Sit at a safe distance",
                    effects:   { char_jeremiah: 5 },
                    sfx:       null,
                    nextScene: "beach_house_morning",
                },
            ],
        },

        {
            id: "beach_house_morning",
            passwordRequired: "SUMMER2026",
            background: {
                video: null,
                image: "assets/images/scene_06_morning.jpg",
                loop:  false,
            },
            audio: {
                music:  "assets/audio/music_soft.mp3",
                sfx:    null,
                loop:   true,
                fadeMs: 2000,
            },
            overlay: null,
            text: "Morning. Sunlight across hardwood floors. You find a note under your door — no signature. Just two words: *Meet me.*\n\nThe bonus chapter is hidden somewhere only true fans know — get the code from the merch tag.",
            choices: [
                {
                    id:        "ch_secret_cove",
                    label:     "Follow the note to Secret Cove »",
                    effects:   {},
                    sfx:       null,
                    nextScene: "secret_cove",
                },
                {
                    id:        "ch_skip_to_end",
                    label:     "Skip to the ending",
                    effects:   {},
                    sfx:       null,
                    nextScene: "ending",
                },
            ],
        },

        /* ─── BONUS PASSWORD-LOCKED CHAPTER ──────────────────────────────── */

        {
            id: "secret_cove",
            passwordRequired: "SUPERFAN",
            background: {
                video: "assets/video/scene_bonus_cove.mp4",
                image: "assets/images/scene_bonus_cove.jpg",
                loop:  true,
            },
            audio: {
                music:  "assets/audio/music_romance.mp3",
                sfx:    "assets/audio/sfx_waves.mp3",
                loop:   true,
                fadeMs: 1500,
            },
            overlay: {
                image:    "assets/images/character_sarah_happy.png",
                position: "bottom-right",
            },
            text: "The cove is hidden behind a wall of sea-grass. No one else has found it — that was the whole point. Conrad is standing in the shallows, watching the horizon.",
            choices: [
                {
                    id:        "ch_wade_in",
                    label:     "Wade into the water beside him",
                    effects:   { char_conrad: 25 },
                    sfx:       null,
                    nextScene: "secret_cove_ending",
                },
                {
                    id:        "ch_watch",
                    label:     "Stay on the shore and just watch",
                    effects:   { char_conrad: 10 },
                    sfx:       null,
                    nextScene: "secret_cove_ending",
                },
            ],
        },

        {
            id: "secret_cove_ending",
            passwordRequired: "SUPERFAN",
            background: {
                video: null,
                image: "assets/images/scene_bonus_cove.jpg",
                loop:  false,
            },
            audio: {
                music:  null,
                sfx:    null,
                loop:   false,
                fadeMs: null,
            },
            overlay: null,
            text: "He turns to look at you. Whatever he's been holding back all summer — it finally moves across his face. No words. Just that.",
            choices: [
                {
                    id:        "ch_to_ending",
                    label:     "Continue to the ending »",
                    effects:   { char_conrad: 10 },
                    sfx:       null,
                    nextScene: "ending",
                },
            ],
        },

        /* ─── ENDING ──────────────────────────────────────────────────────── */

        {
            id: "ending",
            ending: true,
            passwordRequired: null,
            background: {
                video: "assets/video/scene_ending.mp4",
                image: "assets/images/scene_ending.jpg",
                loop:  false,
            },
            audio: {
                music:  "assets/audio/music_credits.mp3",
                sfx:    null,
                loop:   false,
                fadeMs: 2000,
            },
            overlay: null,
            text: "The summer changed everything. And maybe that was exactly what you needed.",
            choices: [],
        },
    ],
};
