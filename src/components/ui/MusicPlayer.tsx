"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./MusicPlayer.module.css";

/* ── Global music control API ──────────────────────────────
   Exposed so other pages (e.g. MemoryTheater, BreakTime) can
   pause/resume the background music player without prop-drilling.
   Owner tokens prevent race conditions across transitions.
   Usage: window.__musicPlayer?.pause("owner") / .resume("owner")
───────────────────────────────────────────────────────── */
declare global {
  interface Window {
    __musicPlayer?: {
      pause: (owner?: string) => void;
      resume: (owner?: string, options?: { allowCurrentRoute?: boolean }) => void;
    };
  }
}

/* ══════════════════════════════════════════════════
   Config — Main background music (Gulabi)
   ══════════════════════════════════════════════════ */
const PLAYLIST = [
  {
    src: "/music/gulabi.mpeg",
    title: "🎵 Gulabi — Background Music",
  },
];

/* Routes where Gulabi must stay stopped so section audio owns playback */
const SUPPRESSED_ROUTES = new Set(["/song"]);
const BREAK_TIME_SCENES = new Set(["temple", "pani", "terrace"]);

function isBreakTimeSceneUrl(path: string | null): boolean {
  if (typeof window === "undefined" || path !== "/break-time") return false;
  const scene = new URLSearchParams(window.location.search).get("scene");
  return scene !== null && BREAK_TIME_SCENES.has(scene);
}

const EQ_DELAYS  = [0, 0.22, 0.44, 0.11, 0.33]; // per-bar animation stagger

interface SavedState { volume: number; loop: boolean; muted: boolean; }
const DEFAULTS: SavedState = { volume: 0.65, loop: true, muted: false };
const STORAGE_KEY = "musicPlayerState";

/* ══════════════════════════════════════════════════
   MusicPlayer
   ══════════════════════════════════════════════════ */
export default function MusicPlayer() {
  const pathname   = usePathname();
  const audioRef   = useRef<HTMLAudioElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [playing,  setPlaying]  = useState(false);
  const [loaded,   setLoaded]   = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  // Lazy initialisers — read localStorage once, safe because ssr:false
  const [volume,  setVolume] = useState<number>(() => {
    try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedState>).volume ?? DEFAULTS.volume; }
    catch { return DEFAULTS.volume; }
  });
  const [muted, setMuted] = useState<boolean>(() => {
    try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedState>).muted ?? DEFAULTS.muted; }
    catch { return DEFAULTS.muted; }
  });
  const [loop, setLoop] = useState<boolean>(() => {
    try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<SavedState>).loop ?? DEFAULTS.loop; }
    catch { return DEFAULTS.loop; }
  });

  const trackIndexRef = useRef(0);
  const loopRef = useRef(loop);
  const playingRef = useRef(playing);
  const pathnameRef = useRef<string | null>(pathname);
  const pauseOwnersRef = useRef<Set<string>>(new Set());
  const urlSceneSuppressedRef = useRef(isBreakTimeSceneUrl(pathname));
  const routeReleasedForRef = useRef<string | null>(null);
  const userPausedRef = useRef(false);
  const hasAutoplayStartedRef = useRef(false);
  const attachAutoplayRef = useRef<() => void>(() => {});
  const cleanupAutoplayRef = useRef<() => void>(() => {});

  const isSuppressed = useCallback(() => {
    const currentPath = pathnameRef.current;
    if (currentPath && SUPPRESSED_ROUTES.has(currentPath) && routeReleasedForRef.current !== currentPath) return true;
    if (urlSceneSuppressedRef.current) return true;
    if (pauseOwnersRef.current.size > 0) return true;
    return false;
  }, []);

  const syncPlayback = useCallback((resetOnStop = false) => {
    const a = audioRef.current;
    if (!a) return;

    if (isSuppressed()) {
      if (!a.paused) {
        a.pause();
      }
      if (resetOnStop) {
        try { a.currentTime = 0; } catch { /* metadata not ready */ }
      }
      return;
    }

    if (userPausedRef.current || a.error) return;

    if (a.paused) {
      a.play()
        .then(() => {
          hasAutoplayStartedRef.current = true;
          cleanupAutoplayRef.current();
        })
        .catch(() => {
          // Blocked by browser autoplay policy — wait for next user gesture
          if (!a.error) attachAutoplayRef.current();
        });
    }
  }, [isSuppressed]);

  useEffect(() => {
    trackIndexRef.current = currentTrackIndex;
  }, [currentTrackIndex]);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  const playNext = useCallback((manual = false) => {
    const a = audioRef.current;
    if (!a || isSuppressed()) return;

    if (PLAYLIST.length === 1) {
      if (!loopRef.current && !manual) {
        setPlaying(false);
        return;
      }
      try { a.currentTime = 0; } catch { /* not ready */ }
      userPausedRef.current = false;
      a.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    let nextIndex = trackIndexRef.current + 1;
    if (nextIndex >= PLAYLIST.length) {
      if (loopRef.current || manual) {
        nextIndex = 0;
      } else {
        setPlaying(false);
        return;
      }
    }

    setLoaded(false);
    setAudioError(false);
    setCurrentTrackIndex(nextIndex);
    a.src = PLAYLIST[nextIndex].src;
    a.load();
    a.play().catch(() => {
      setPlaying(false);
    });
  }, [isSuppressed]);

  const playPrev = useCallback((manual = false) => {
    const a = audioRef.current;
    if (!a || isSuppressed()) return;

    if (PLAYLIST.length === 1) {
      if (!loopRef.current && !manual) {
        setPlaying(false);
        return;
      }
      try { a.currentTime = 0; } catch { /* not ready */ }
      userPausedRef.current = false;
      a.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    let prevIndex = trackIndexRef.current - 1;
    if (prevIndex < 0) {
      prevIndex = PLAYLIST.length - 1;
    }

    setLoaded(false);
    setAudioError(false);
    setCurrentTrackIndex(prevIndex);
    a.src = PLAYLIST[prevIndex].src;
    a.load();
    a.play().catch(() => {
      setPlaying(false);
    });
  }, [isSuppressed]);

  /* ── Init single audio element (once on mount) ── */
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;
    audio.preload  = "metadata";
    audio.volume = volume;
    audio.muted  = muted;
    audio.loop   = false; // Managed manually for playlist/loop control

    const cleanupAutoplay = () => {
      window.removeEventListener("click", startAutoplay);
      window.removeEventListener("touchstart", startAutoplay);
      window.removeEventListener("keydown", startAutoplay);
    };

    const startAutoplay = () => {
      if (hasAutoplayStartedRef.current) {
        cleanupAutoplay();
        return;
      }
      if (isSuppressed() || userPausedRef.current) return;
      if (audio.error) {
        cleanupAutoplay();
        return;
      }
      audio.play()
        .then(() => {
          hasAutoplayStartedRef.current = true;
          cleanupAutoplay();
        })
        .catch(() => {
          // Blocked or failed, keep waiting for interaction
        });
    };

    const attachAutoplay = () => {
      window.removeEventListener("click", startAutoplay);
      window.removeEventListener("touchstart", startAutoplay);
      window.removeEventListener("keydown", startAutoplay);
      window.addEventListener("click", startAutoplay);
      window.addEventListener("touchstart", startAutoplay);
      window.addEventListener("keydown", startAutoplay);
    };

    attachAutoplayRef.current = attachAutoplay;
    cleanupAutoplayRef.current = cleanupAutoplay;

    const handleCanPlay = () => {
      setLoaded(true);
      setAudioError(false);
    };
    const handlePlay = () => {
      if (isSuppressed()) {
        audio.pause();
        setPlaying(false);
        return;
      }
      setPlaying(true);
      setAudioError(false);
    };
    const handlePause = () => {
      const a = audioRef.current;
      if (a && !isSuppressed() && (a.ended || (a.duration > 0 && a.currentTime >= a.duration - 0.3))) {
        return;
      }
      setPlaying(false);
    };
    const handleEnded = () => {
      playNext(false);
    };
    const handleError = () => {
      setLoaded(false);
      setPlaying(false);
      setAudioError(true);
      cleanupAutoplay();
    };

    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("play",    handlePlay);
    audio.addEventListener("pause",   handlePause);
    audio.addEventListener("ended",   handleEnded);
    audio.addEventListener("error",   handleError);

    /* Load the first track */
    audio.src = PLAYLIST[trackIndexRef.current].src;
    audio.load();

    // Respect route suppression on initial load
    if (!isSuppressed() && !userPausedRef.current) {
      startAutoplay();
    }
    if (!hasAutoplayStartedRef.current) {
      attachAutoplay();
    }

    return () => {
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("play",    handlePlay);
      audio.removeEventListener("pause",   handlePause);
      audio.removeEventListener("ended",   handleEnded);
      audio.removeEventListener("error",   handleError);
      cleanupAutoplay();
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init single Audio element once on mount
  }, []);

  /* ── Sync Gulabi playback when active route changes ── */
  useEffect(() => {
    const prevPath = pathnameRef.current;
    pathnameRef.current = pathname;
    if (prevPath !== pathname) {
      routeReleasedForRef.current = null;
    }

    if (pathname === "/break-time") {
      urlSceneSuppressedRef.current = isBreakTimeSceneUrl(pathname);
    } else {
      urlSceneSuppressedRef.current = false;
      // Clear break-time lock if navigating away from /break-time
      if (prevPath === "/break-time") {
        pauseOwnersRef.current.delete("break-time-scene");
      }
    }

    if (prevPath === "/song" && pathname !== "/song") {
      pauseOwnersRef.current.delete("song");
    }

    // Never reset currentTime so Gulabi resumes from where it left off
    syncPlayback(false);
  }, [pathname, syncPlayback]);

  /* ── Expose global music control API ── */
  useEffect(() => {
    const pauseMusic = (owner = "default") => {
      pauseOwnersRef.current.add(owner);
      if (owner === "song" && pathnameRef.current === "/song") {
        routeReleasedForRef.current = null;
      }
      syncPlayback(false);
    };
    const resumeMusic = (owner = "default", options?: { allowCurrentRoute?: boolean }) => {
      pauseOwnersRef.current.delete(owner);
      if (owner === "break-time-scene") {
        urlSceneSuppressedRef.current = false;
      }
      if (options?.allowCurrentRoute && pathnameRef.current) {
        routeReleasedForRef.current = pathnameRef.current;
      }
      syncPlayback(false);
    };
    window.__musicPlayer = { pause: pauseMusic, resume: resumeMusic };
    return () => { delete window.__musicPlayer; };
  }, [syncPlayback]);

  /* ── Persist helpers ── */
  const persist = useCallback((patch: Partial<SavedState>) => {
    try {
      const current: SavedState = { volume, muted, loop, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch { /* no-op */ }
  }, [volume, muted, loop]);

  /* ── Controls ── */
  const togglePlay = useCallback(async () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      userPausedRef.current = true;
      a.pause();
    } else {
      if (isSuppressed()) return;
      userPausedRef.current = false;
      try {
        await a.play();
        hasAutoplayStartedRef.current = true;
        cleanupAutoplayRef.current();
      } catch {
        /* Autoplay blocked or file missing */
      }
    }
  }, [playing, isSuppressed]);

  const toggleMute = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    const next = !a.muted;
    a.muted = next;
    setMuted(next);
    persist({ muted: next });
  }, [persist]);

  const onVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    const a = audioRef.current;
    if (!a) return;
    a.volume = v;
    if (v > 0 && a.muted) { a.muted = false; setMuted(false); }
    setVolume(v);
    persist({ volume: v, muted: v === 0 });
  }, [persist]);

  const toggleLoop = useCallback(() => {
    const next = !loop;
    setLoop(next);
    persist({ loop: next });
  }, [loop, persist]);

  const effectiveVolume = muted ? 0 : volume;

  const currentTitle = PLAYLIST[currentTrackIndex].title;

  return (
    <div className={styles.root}>
      {/* ── Expanded panel ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: 18, scale: 0.90 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: 18,  scale: 0.90 }}
            transition={{ duration: 0.32, ease: [0.34, 1.56, 0.64, 1] }}
            role="dialog"
            aria-label="Music player"
          >
            {/* Song title marquee */}
            <div className={styles.titleWrap}>
              <div className={styles.marquee} key={currentTrackIndex}>
                <span className={styles.marqueeInner}>
                  {currentTitle}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{currentTitle}
                </span>
              </div>
            </div>

            {/* Animated equalizer */}
            <div className={styles.equalizer} aria-hidden="true">
              {EQ_DELAYS.map((d, i) => (
                <div
                  key={i}
                  className={`${styles.eqBar} ${playing && !muted ? styles.eqBarActive : ""}`}
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
            </div>

            {/* Control buttons */}
            <div className={styles.controls}>
              <button
                className={`${styles.ctrlBtn} ${loop ? styles.ctrlBtnOn : ""}`}
                onClick={toggleLoop}
                aria-label={loop ? "Disable playlist loop" : "Enable playlist loop"}
                title="Toggle playlist loop"
              >
                🔁
              </button>

              <button
                className={styles.ctrlBtn}
                onClick={() => playPrev(true)}
                aria-label="Previous track"
                title="Previous track"
              >
                ⏮
              </button>

              <button
                className={`${styles.ctrlBtn} ${styles.playBtn}`}
                onClick={togglePlay}
                aria-label={playing ? "Pause" : "Play"}
                title={playing ? "Pause" : "Play"}
              >
                {playing ? "⏸" : "▶"}
              </button>

              <button
                className={styles.ctrlBtn}
                onClick={() => playNext(true)}
                aria-label="Next track"
                title="Next track"
              >
                ⏭
              </button>

              <button
                className={styles.ctrlBtn}
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                title={muted ? "Unmute" : "Mute"}
              >
                {effectiveVolume === 0 ? "🔇" : effectiveVolume < 0.4 ? "🔉" : "🔊"}
              </button>
            </div>

            {/* Volume slider */}
            <div className={styles.volRow}>
              <span aria-hidden="true" className={styles.volIcon}>🔉</span>
              <input
                className={styles.slider}
                type="range" min={0} max={1} step={0.05}
                value={effectiveVolume}
                onChange={onVolumeChange}
                aria-label="Volume"
              />
              <span aria-hidden="true" className={styles.volIcon}>🔊</span>
            </div>

            {/* Hint if file not yet found */}
            {audioError ? (
              <p className={styles.hint}>
                📂 Missing file: public{PLAYLIST[currentTrackIndex].src}
              </p>
            ) : !loaded ? (
              <p className={styles.hint}>
                📂 Loading track audio...
              </p>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating toggle button ── */}
      <motion.button
        className={`${styles.fab} ${playing ? styles.fabPlaying : ""}`}
        onClick={() => setExpanded((v) => !v)}
        whileHover={{ scale: 1.10 }}
        whileTap={{ scale: 0.90 }}
        aria-label={expanded ? "Close music player" : "Open music player"}
        title="Music"
      >
        {/* Mini equalizer visible on FAB when playing & collapsed */}
        {playing && !expanded && (
          <div className={styles.fabEq} aria-hidden="true">
            {[0, 0.15, 0.3].map((d, i) => (
              <div key={i} className={`${styles.fabEqBar} ${styles.eqBarActive}`}
                style={{ animationDelay: `${d}s` }} />
            ))}
          </div>
        )}

        {/* Note icon (shown when not playing) */}
        {!playing && <span className={styles.noteIcon} aria-hidden="true">🎵</span>}

        {/* Pulse ring */}
        {playing && <span className={styles.pulseRing} aria-hidden="true" />}
      </motion.button>
    </div>
  );
}
