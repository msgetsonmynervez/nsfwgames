/*
 * MediaManager.js — Video/image background crossfade, portrait overlays, asset checks.
 *
 * Background layer stack (z-index low→high):
 *   #bg-image  (z-index: -3) — image fallback
 *   #bg-video-1 / #bg-video-2 (z-index: -2 / -1 when active) — video crossfade pair
 */

const VIDEO_STALL_TIMEOUT_MS = 6000;

export class MediaManager {
    constructor() {
        this._bgImage    = document.getElementById('bg-image');
        this._video1     = document.getElementById('bg-video-1');
        this._video2     = document.getElementById('bg-video-2');
        this._overlay    = document.getElementById('character-overlay');
        this._overlayImg = document.getElementById('character-overlay-img');
        this._activeVideo = null;  // whichever video element currently has .active
    }

    // Main entry — call this on every scene transition.
    async transitionBackground(scene) {
        const bg = scene.background;
        if (!bg) return;

        const hasVideo = bg.video && bg.video.length > 0;
        const hasImage = bg.image && bg.image.length > 0;

        // Both null → keep whatever is showing (inherit)
        if (!hasVideo && !hasImage) return;

        if (hasVideo) {
            const loaded = await this._tryLoadVideo(bg.video, bg.loop ?? true);
            if (loaded) {
                document.body.classList.add('has-video');
                this._hideImage();
                return;
            }
        }

        // Video failed or absent — fall back to image
        if (hasImage) {
            this._showImage(bg.image);
            document.body.classList.remove('has-video');
        } else {
            // No image either — black background
            this._hideImage();
            document.body.classList.remove('has-video');
        }
    }

    // Returns the idle <video> element (the one without .active).
    _idleVideo() {
        return this._activeVideo === this._video1 ? this._video2 : this._video1;
    }

    // Attempts to load and crossfade a new video. Returns true on success.
    _tryLoadVideo(src, loop) {
        return new Promise(resolve => {
            const next = this._idleVideo();
            next.loop = loop;
            next.src  = src;
            next.load();

            let resolved = false;
            let stallTimer = null;

            const succeed = () => {
                if (resolved) return;
                resolved = true;
                clearTimeout(stallTimer);
                cleanup();
                this._crossfadeToVideo(next);
                resolve(true);
            };

            const fail = () => {
                if (resolved) return;
                resolved = true;
                clearTimeout(stallTimer);
                cleanup();
                next.src = '';
                resolve(false);
            };

            const cleanup = () => {
                next.removeEventListener('canplay', succeed);
                next.removeEventListener('error',   fail);
            };

            next.addEventListener('canplay', succeed, { once: true });
            next.addEventListener('error',   fail,    { once: true });

            // Stall guard for slow mobile connections
            stallTimer = setTimeout(fail, VIDEO_STALL_TIMEOUT_MS);

            next.play().catch(() => { /* autoplay policy — video will play after gesture */ });
        });
    }

    _crossfadeToVideo(nextVideo) {
        const prev = this._activeVideo;
        nextVideo.classList.add('active');
        this._activeVideo = nextVideo;
        if (prev) {
            // CSS transition handles the opacity fade; pause after
            setTimeout(() => {
                prev.classList.remove('active');
                prev.pause();
                prev.src = '';
            }, 550);
        }
    }

    _showImage(src) {
        this._bgImage.style.backgroundImage = `url('${CSS.escape ? src : src}')`;
        this._bgImage.classList.add('active');
        // Fade out both videos
        [this._video1, this._video2].forEach(v => {
            v.classList.remove('active');
            setTimeout(() => { v.pause(); v.src = ''; }, 550);
        });
        this._activeVideo = null;
    }

    _hideImage() {
        this._bgImage.classList.remove('active');
        this._bgImage.style.backgroundImage = '';
    }

    // Portrait overlay management.
    updateOverlay(overlayConfig) {
        if (!overlayConfig || !overlayConfig.image) {
            this._overlay.classList.remove('active', 'pos-right', 'pos-left', 'pos-center');
            return;
        }
        this._overlayImg.src = overlayConfig.image;
        this._overlay.classList.remove('pos-right', 'pos-left', 'pos-center');
        const posClass = {
            'bottom-right': 'pos-right',
            'bottom-left':  'pos-left',
            'center':       'pos-center',
        }[overlayConfig.position || 'bottom-right'] || 'pos-right';
        this._overlay.classList.add('active', posClass);
    }

    // HEAD-checks every URL in the asset manifest. Logs warnings, never blocks.
    checkAssetManifest(manifest) {
        if (!Array.isArray(manifest)) return;
        for (const url of manifest) {
            fetch(url, { method: 'HEAD' }).then(res => {
                if (!res.ok) console.warn(`[ASSET MISSING] ${url} (HTTP ${res.status})`);
            }).catch(() => {
                console.warn(`[ASSET MISSING] ${url} (network error)`);
            });
        }
    }

    // Preloads metadata for the given list of scene background URLs without
    // downloading full files — primes the browser cache for faster first-play.
    preloadSceneMedia(scenes) {
        for (const scene of scenes.slice(0, 3)) {
            const bg = scene?.background;
            if (!bg) continue;
            if (bg.video) {
                const v = document.createElement('video');
                v.preload = 'metadata';
                v.src = bg.video;
            }
            if (bg.image) {
                const img = new Image();
                img.src = bg.image;
            }
        }
    }
}
