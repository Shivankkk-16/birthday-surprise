"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import InteractiveMiniActivity, { type ActivityType } from "./InteractiveMiniActivity";
import DateVoucherCard, { type VoucherConfig } from "./DateVoucherCard";
import styles from "./BreakTimeExperience.module.css";

/* ════════════════════════════════════════════════════════
   TYPES
   ════════════════════════════════════════════════════════ */
type SceneId = "temple" | "pani" | "terrace";

interface Beat {
  img: string;
  dialog: string;
  speaker: "boy" | "girl" | "narrator";
  bg: string;
  effect: "hearts" | "petals" | "sparkles" | "stars" | "none";
  charPos: "left" | "center" | "right";
  charAnim: "idle" | "lean" | "laugh" | "bounce" | "enter-left" | "enter-right";
  bgShift?: number;
  activity?: ActivityType;
  showVoucher?: boolean;
}

/* ════════════════════════════════════════════════════════
   STORIES
   ════════════════════════════════════════════════════════ */
const TEMPLE: Beat[] = [
  { img:"/chibi/temple-walking.png",       bg:"/chibi/bg-temple.png", speaker:"narrator", effect:"petals",   charPos:"center", charAnim:"enter-left",  bgShift:0,   dialog:"नरसिम्हा स्वामी मंदिर... सुनहरी शाम, और चारों तरफ हवा में उड़ती फूलों की पंखुड़ियाँ 🌸" },
  { img:"/chibi/temple-walking.png",       bg:"/chibi/bg-temple.png", speaker:"boy",      effect:"petals",   charPos:"left",   charAnim:"idle",        bgShift:-4,  dialog:"ये मंदिर कितना शांत है ना... 😊" },
  { img:"/chibi/temple-walking.png",       bg:"/chibi/bg-temple.png", speaker:"girl",     effect:"petals",   charPos:"left",   charAnim:"bounce",      bgShift:-4,  dialog:"हाँ! मैं यहीं छोटे-छोटे दीये जलाकर प्रार्थना करूँगी! 🪔", activity:"temple_diyas" },
  { img:"/chibi/temple-pillar.png",        bg:"/chibi/bg-temple.png", speaker:"narrator", effect:"hearts",   charPos:"center", charAnim:"enter-right", bgShift:-8,  dialog:"मंदिर के चारों तरफ साथ चलते हुए... वो चुपचाप बस उसे ही देखे जा रहा था 💕" },
  { img:"/chibi/temple-pillar.png",        bg:"/chibi/bg-temple.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"idle",        bgShift:-8,  dialog:"..." },
  { img:"/chibi/temple-pillar.png",        bg:"/chibi/bg-temple.png", speaker:"girl",     effect:"hearts",   charPos:"left",   charAnim:"bounce",      bgShift:-8,  dialog:"क्या हुआ? ऐसे क्यों देख रहे हो? 😏", activity:"temple_reply" },
  { img:"/chibi/temple-pillar.png",        bg:"/chibi/bg-temple.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"lean",        bgShift:-8,  dialog:"अरे... कुछ नहीं! बस... मंदिर बहुत खूबसूरत लग रहा है 😅" },
  { img:"/chibi/temple-pillar.png",        bg:"/chibi/bg-temple.png", speaker:"girl",     effect:"hearts",   charPos:"left",   charAnim:"laugh",       bgShift:-8,  dialog:"ओह, मंदिर? 😂 ठीक है, ठीक है..." },
  { img:"/chibi/temple-holding-hands.png", bg:"/chibi/bg-temple.png", speaker:"narrator", effect:"petals",   charPos:"center", charAnim:"enter-left",  bgShift:-12, dialog:"परिक्रमा पूरी करते हुए... उसने बिना कुछ कहे धीरे से उसका हाथ थाम लिया 🌸" },
  { img:"/chibi/temple-holding-hands.png", bg:"/chibi/bg-temple.png", speaker:"girl",     effect:"petals",   charPos:"center", charAnim:"idle",        bgShift:-12, dialog:"😊 ✨" },
  { img:"/chibi/temple-holding-hands.png", bg:"/chibi/bg-temple.png", speaker:"boy",      effect:"hearts",   charPos:"center", charAnim:"idle",        bgShift:-12, dialog:"फिर आएँगे यहाँ... एक दिन 🙏" },
  { img:"/chibi/temple-holding-hands.png", bg:"/chibi/bg-temple.png", speaker:"girl",     effect:"hearts",   charPos:"center", charAnim:"bounce",      bgShift:-12, dialog:"ज़रूर 💕", showVoucher:true },
];

const PANI: Beat[] = [
  { img:"/chibi/pani-arriving.png",  bg:"/chibi/bg-pani.png", speaker:"narrator", effect:"none",     charPos:"left",   charAnim:"enter-left",  bgShift:0,   dialog:"शाम की सड़क पर टहलते-टहलते... 🌆" },
  { img:"/chibi/pani-arriving.png",  bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"none",     charPos:"left",   charAnim:"idle",        bgShift:0,   dialog:"इस सड़क पर हम कितनी बार चले हैं... कितनी सारी यादें जुड़ी हैं 😊" },
  { img:"/chibi/pani-arriving.png",  bg:"/chibi/bg-pani.png", speaker:"girl",     effect:"sparkles", charPos:"center", charAnim:"bounce",      bgShift:-5,  dialog:"अरे!! पानी पूरी वाला!! चलो चलो!! 😍🏃" },
  { img:"/chibi/pani-arriving.png",  bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"sparkles", charPos:"left",   charAnim:"idle",        bgShift:-5,  dialog:"अरे रुको रुको— तुम इतनी जल्दी क्यों भागने लगती हो 😨", activity:"pani_maker" },
  { img:"/chibi/pani-asking.png",    bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"lean",        bgShift:-8,  dialog:"एक बात पूछूँ...? 😅" },
  { img:"/chibi/pani-asking.png",    bg:"/chibi/bg-pani.png", speaker:"girl",     effect:"hearts",   charPos:"left",   charAnim:"idle",        bgShift:-8,  dialog:"पूछो-पूछो, बोलो! 😊" },
  { img:"/chibi/pani-asking.png",    bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"lean",        bgShift:-8,  dialog:"मैं... ये पूरी तुम्हें अपने हाथ से खिला दूँ? 🥺" },
  { img:"/chibi/pani-asking.png",    bg:"/chibi/bg-pani.png", speaker:"girl",     effect:"hearts",   charPos:"center", charAnim:"bounce",      bgShift:-8,  dialog:"😳 ... अच्छा ठीक है!! खिला दो! 😂", activity:"pani_bite" },
  { img:"/chibi/pani-feeding.png",   bg:"/chibi/bg-pani.png", speaker:"narrator", effect:"hearts",   charPos:"center", charAnim:"enter-right", bgShift:-12, dialog:"वो बहुत ध्यान से पूरी उसकी तरफ बढ़ाता है... दोनों शरमाकर मुस्कुरा रहे थे 💕" },
  { img:"/chibi/pani-feeding.png",   bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"hearts",   charPos:"center", charAnim:"lean",        bgShift:-12, dialog:"अच्छी लगी? 😊" },
  { img:"/chibi/pani-reaction.png",  bg:"/chibi/bg-pani.png", speaker:"girl",     effect:"sparkles", charPos:"center", charAnim:"bounce",      bgShift:-6,  dialog:"बहुत ही ज़्यादा टेस्टी!! 🤩 तुम अपने हाथ से खिलाते हो तो और भी स्वादिष्ट लगती है!!" },
  { img:"/chibi/pani-reaction.png",  bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"laugh",       bgShift:-6,  dialog:"😂 जब तुम ऐसे खुश होती हो ना, तो मुझे बहुत अच्छा लगता है! 💕" },
  { img:"/chibi/pani-reaction.png",  bg:"/chibi/bg-pani.png", speaker:"girl",     effect:"hearts",   charPos:"center", charAnim:"bounce",      bgShift:-6,  dialog:"क्या मतलब?! 😏 बोलो बोलो!!" },
  { img:"/chibi/pani-reaction.png",  bg:"/chibi/bg-pani.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"idle",        bgShift:-6,  dialog:"... फिर आएँगे यहीं 😊", showVoucher:true },
];

const TERRACE: Beat[] = [
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"narrator", effect:"stars",    charPos:"center", charAnim:"enter-left",  bgShift:0,   dialog:"देर रात की छत... नीचे जगमगाता शहर, ऊपर पूरा चाँद 🌙" },
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"girl",     effect:"stars",    charPos:"right",  charAnim:"idle",        bgShift:0,   dialog:"आज चाँद कितना खूबसूरत लग रहा है ना! ✨" },
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"stars",    charPos:"left",   charAnim:"idle",        bgShift:0,   dialog:"हाँ... 😊" },
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"girl",     effect:"stars",    charPos:"right",  charAnim:"idle",        bgShift:0,   dialog:"क्या सोच रहे हो? इतने चुपचाप क्यों हो? 🤔" },
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"lean",        bgShift:-4,  dialog:"बस सोच रहा हूँ कि ये पल कभी भूल नहीं पाऊँगा 😊", activity:"terrace_stars" },
  { img:"/chibi/terrace-laughing.png", bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"sparkles", charPos:"center", charAnim:"enter-right", bgShift:-6,  dialog:"कॉलेज में पहली बार ही पता होता ना कि तुम इतनी प्यारी हँसती हो... तो बहुत पहले ही बात कर लेता 😄" },
  { img:"/chibi/terrace-laughing.png", bg:"/chibi/bg-terrace.png", speaker:"girl",     effect:"sparkles", charPos:"right",  charAnim:"bounce",      bgShift:-6,  dialog:"बस करो!! 😂😂 तुम भी ना, कुछ भी कहते हो!!" },
  { img:"/chibi/terrace-laughing.png", bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"sparkles", charPos:"left",   charAnim:"laugh",       bgShift:-6,  dialog:"सच्ची कह रहा हूँ 😂" },
  { img:"/chibi/terrace-laughing.png", bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"hearts",   charPos:"left",   charAnim:"idle",        bgShift:-4,  dialog:"ऐसे ही हमेशा हँसती रहा करो... 💕" },
  { img:"/chibi/terrace-sitting.png",  bg:"/chibi/bg-terrace.png", speaker:"narrator", effect:"stars",    charPos:"center", charAnim:"enter-left",  bgShift:-8,  dialog:"एक लंबी, सुकून भरी खामोशी... बस वो दोनों और ऊपर चाँद 🌙" },
  { img:"/chibi/terrace-lap.png",      bg:"/chibi/bg-terrace.png", speaker:"narrator", effect:"hearts",   charPos:"center", charAnim:"enter-left",  bgShift:-10, dialog:"उसने बिना कुछ कहे धीरे से अपना सिर उसकी गोद में रख लिया... 🥺" },
  { img:"/chibi/terrace-lap.png",      bg:"/chibi/bg-terrace.png", speaker:"girl",     effect:"hearts",   charPos:"center", charAnim:"idle",        bgShift:-10, dialog:"सो जाओ... 😊" },
  { img:"/chibi/terrace-lap.png",      bg:"/chibi/bg-terrace.png", speaker:"boy",      effect:"hearts",   charPos:"center", charAnim:"idle",        bgShift:-10, dialog:"जब तुम मेरे बालों में हाथ फेरती हो ना... दुनिया का सबसे अच्छा एहसास होता है 🥺", activity:"terrace_stroke" },
  { img:"/chibi/terrace-lap.png",      bg:"/chibi/bg-terrace.png", speaker:"girl",     effect:"hearts",   charPos:"center", charAnim:"idle",        bgShift:-10, dialog:"सो जाओ मेरे इंट्रोवर्ट... 💕" },
  { img:"/chibi/terrace-lap.png",      bg:"/chibi/bg-terrace.png", speaker:"narrator", effect:"stars",    charPos:"center", charAnim:"idle",        bgShift:-10, dialog:"चाँदनी रात के तले... ये पल हमेशा के लिए है 🌙💕", showVoucher:true },
];

const STORIES: Record<SceneId, Beat[]> = { temple: TEMPLE, pani: PANI, terrace: TERRACE };

const SCENE_TRACKS: Record<SceneId, { src: string; title: string; shortLabel: string }[]> = {
  temple:  [{ src: "/music/aaj-se-teri.mpeg", title: "🎵 Aaj Se Teri", shortLabel: "Aaj Se Teri" }],
  pani:    [{ src: "/music/aaj-se-teri.mpeg", title: "🎵 Aaj Se Teri", shortLabel: "Aaj Se Teri" }],
  terrace: [{ src: "/music/aaj-se-teri.mpeg", title: "🎵 Aaj Se Teri", shortLabel: "Aaj Se Teri" }],
};

const VOUCHERS: Record<SceneId, VoucherConfig> = {
  temple: {
    id: "temple",
    emoji: "🛕",
    title: "Temple Date Pass",
    promise: "One real giri pradakshana together at Narasimha Swami Temple — just the two of us, at sunset 🌅",
    secretReveal: "🪔 Your Real Date Promise",
    secretNote: "He'll light diyas with you & hold your hand the whole way 💕",
  },
  pani: {
    id: "pani",
    emoji: "🍜",
    title: "Pani Puri Date Pass",
    promise: "One evening at our favourite pani puri stall — he'll make and feed every single one 🥺",
    secretReveal: "🍜 Your Real Date Promise",
    secretNote: "Extra spicy, just the way you like it 😂💕",
  },
  terrace: {
    id: "terrace",
    emoji: "🌙",
    title: "Moonlit Terrace Pass",
    promise: "One late night terrace session — talking, laughing, and just being together under the stars 🌟",
    secretReveal: "🌙 Your Real Date Promise",
    secretNote: "He'll rest his head on your lap, you can stroke his hair 💕",
  },
};

const EFFECTS: Record<Beat["effect"], string[]> = {
  hearts:   ["💕","💖","❤️","💗","💞"],
  petals:   ["🌸","🌺","🌼","🪷","🌸"],
  sparkles: ["✨","⭐","💫","🌟","✨"],
  stars:    ["⭐","🌟","💫","✨","⭐"],
  none:     [],
};

const SCENE_INFO = [
  { id:"temple"  as SceneId, emoji:"🛕", label:"Temple Date",    desc:"Pradakshana at Narasimha Swami Temple 🙏" },
  { id:"pani"    as SceneId, emoji:"🍜", label:"Pani Puri Date", desc:"Evening street food adventure 😍"         },
  { id:"terrace" as SceneId, emoji:"🌙", label:"Something Else", desc:"Moonlit terrace night together 💕"        },
];

/* ════════════════════════════════════════════════════════
   MUSIC HOOK
   ════════════════════════════════════════════════════════ */
function useSceneAudio(src: string, owner = "break-time-scene") {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playingSrc, setPlayingSrc] = useState<string | null>(null);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(0.6);

  useEffect(() => {
    window.__musicPlayer?.pause(owner);
    const audio = new Audio(src);
    audio.loop = false;
    audio.volume = muted ? 0 : vol;
    ref.current = audio;

    const handleError = () => {
      setPlayingSrc(null);
      setErrorSrc(src);
      window.__musicPlayer?.resume(owner);
    };
    const handlePlay = () => {
      window.__musicPlayer?.pause(owner);
      setPlayingSrc(src);
      setErrorSrc(null);
    };
    const handlePause = () => {
      setPlayingSrc((prev) => (prev === src ? null : prev));
    };
    const handleEnded = () => {
      setPlayingSrc(null);
      window.__musicPlayer?.resume(owner);
    };

    audio.addEventListener("error", handleError);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.play().catch(() => {
      setPlayingSrc((prev) => (prev === src ? null : prev));
      if (audio.error) {
        setErrorSrc(src);
        window.__musicPlayer?.resume(owner);
      }
    });

    return () => {
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
      audio.src = "";
      ref.current = null;
      window.__musicPlayer?.resume(owner);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, owner]);

  useEffect(() => {
    if (ref.current) ref.current.volume = muted ? 0 : vol;
  }, [vol, muted]);

  const playing = playingSrc === src;
  const audioError = errorSrc === src;

  const toggle = useCallback(() => {
    const audio = ref.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlayingSrc(null);
    } else {
      window.__musicPlayer?.pause(owner);
      audio.play().catch(() => {
        setPlayingSrc(null);
        if (audio.error) setErrorSrc(src);
      });
    }
  }, [playing, src, owner]);

  return { playing, audioError, toggle, muted, setMuted, vol, setVol };
}

/* ════════════════════════════════════════════════════════
   PARTICLES HOOK
   ════════════════════════════════════════════════════════ */
interface Particle { id: number; x: number; e: string; dur: number; size: number; }

function useParticles(effect: Beat["effect"]) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setParticles([]);
    if (effect === "none") return;
    const emojis = EFFECTS[effect];
    timerRef.current = setInterval(() => {
      setParticles(p => [...p.slice(-18), {
        id: Date.now() + Math.random(),
        x: 5 + Math.random() * 90,
        e: emojis[Math.floor(Math.random() * emojis.length)],
        dur: 2.4 + Math.random() * 2,
        size: 16 + Math.floor(Math.random() * 12),
      }]);
    }, 400);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [effect]);

  return particles;
}

/* ════════════════════════════════════════════════════════
   CHAR HELPERS
   ════════════════════════════════════════════════════════ */
function charStyle(pos: Beat["charPos"]): React.CSSProperties {
  if (pos === "left")  return { left: "5%",  right: "auto", transform: "none" };
  if (pos === "right") return { right: "5%", left: "auto",  transform: "none" };
  return { left: "50%", right: "auto", transform: "translateX(-50%)" };
}
function charInitial(anim: Beat["charAnim"]) {
  if (anim === "enter-left")  return { opacity: 0, x: -160, scale: 0.85 };
  if (anim === "enter-right") return { opacity: 0, x:  160, scale: 0.85 };
  return { opacity: 0, scale: 0.9 };
}
function charAnimate(anim: Beat["charAnim"]) {
  if (anim === "lean") return { opacity: 1, x: 20, scale: 1.03 };
  return { opacity: 1, x: 0, scale: 1 };
}

/* ════════════════════════════════════════════════════════
   SELECTION SCREEN
   ════════════════════════════════════════════════════════ */
function SelectScreen({ onSelect, visited }: {
  onSelect: (s: SceneId) => void;
  visited: Set<SceneId>;
}) {
  const router = useRouter();
  return (
    <motion.div className={styles.selWrap}
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.5 }}>

      <motion.div className={styles.selHero}
        initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
        transition={{ delay:0.1, duration:0.6, type:"spring" as const, stiffness:60 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/chibi/couple-standing.png" alt="" className={styles.selHeroImg}/>
        <div className={styles.selHeroHearts}>
          {["💕","💖","❤️"].map((h,i)=>(
            <span key={i} className={styles.selHeroHeart} style={{animationDelay:`${i*0.4}s`}}>{h}</span>
          ))}
        </div>
      </motion.div>

      <motion.div className={styles.selTextBlock}
        initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
        transition={{ delay:0.25 }}>
        <h1 className={styles.selTitle}>I think you&apos;re tired now... 🥺</h1>
        <p className={styles.selSub}>
          Let&apos;s take a little break together!<br/>
          <span className={styles.selSubLight}>Where do you want to go?</span>
        </p>
      </motion.div>

      <div className={styles.selCards}>
        {SCENE_INFO.map((s,i) => (
          <motion.button key={s.id} className={styles.selCard}
            onClick={() => onSelect(s.id)}
            initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:0.35 + i*0.12 }}
            whileHover={{ y:-8, scale:1.04 }}
            whileTap={{ scale:0.96 }}>
            <span className={styles.selCardEmoji}>{s.emoji}</span>
            <span className={styles.selCardLabel}>{s.label}</span>
            <span className={styles.selCardDesc}>{s.desc}</span>
            {visited.has(s.id) && <span className={styles.selCardWatched}>Watched 💕</span>}
          </motion.button>
        ))}
      </div>

      <motion.button className={styles.selSkip}
        onClick={() => router.push("/gift")}
        initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.7 }}
        whileHover={{ scale:1.04 }} whileTap={{ scale:0.96 }}>
        <span className={styles.selSkipShimmer}/>
        Skip to Gift → 🎁
      </motion.button>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════
   STORY SCREEN — full screen visual novel
   ════════════════════════════════════════════════════════ */
function StoryScreen({ sceneId, onBack }: { sceneId: SceneId; onBack: () => void }) {
  const router = useRouter();
  const beats  = STORIES[sceneId];

  const [beat, setBeat]               = useState(0);
  const [text, setText]               = useState("");
  const [typing, setTyping]           = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [activityResult, setActivityResult] = useState<string | undefined>();
  const [showVoucher, setShowVoucher] = useState(false);
  const [claimedVouchers, setClaimedVouchers] = useState<Set<SceneId>>(new Set());

  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const current   = beats[beat];
  const particles = useParticles(current.effect);
  const tracks = SCENE_TRACKS[sceneId];
  const [trackIdx, setTrackIdx] = useState(0);
  const track = tracks[trackIdx] ?? tracks[0];
  const { playing, audioError, toggle, muted, setMuted, vol, setVol } = useSceneAudio(track.src);
  const isLast = beat === beats.length - 1;

  /* Typewriter (grapheme-safe for Hindi Devanagari & emojis) */
  useEffect(() => {
    if (typingRef.current) clearInterval(typingRef.current);
    setText("");
    setTyping(true);
    let i = 0;
    const t = current.dialog;
    const chars =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(t), (s) => s.segment)
        : Array.from(t);
    typingRef.current = setInterval(() => {
      i++;
      setText(chars.slice(0, i).join(""));
      if (i >= chars.length) { clearInterval(typingRef.current!); setTyping(false); }
    }, 30);
    return () => { if (typingRef.current) clearInterval(typingRef.current); };
  }, [beat, current.dialog]);

  /* Advance */
  const advance = useCallback(() => {
    if (showActivity || showVoucher) return;
    if (typing) {
      if (typingRef.current) clearInterval(typingRef.current);
      setText(current.dialog);
      setTyping(false);
      return;
    }
    // Show activity before moving on (only if not already completed)
    if (current.activity && !activityResult) {
      setShowActivity(true);
      return;
    }
    if (!isLast) {
      setActivityResult(undefined);
      setBeat(b => b + 1);
    }
  }, [showActivity, showVoucher, typing, current, isLast, activityResult]);

  /* Keyboard */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (["Space","ArrowRight","Enter"].includes(e.code)) { e.preventDefault(); advance(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [advance]);

  const sceneInfo = SCENE_INFO.find(s => s.id === sceneId)!;

  return (
    <>
      <style>{`
        @keyframes idleBob    { 0%,100%{transform:translateY(0)}    50%{transform:translateY(-10px)} }
        @keyframes leanAnim   { 0%,100%{transform:translateX(0) rotate(0)}   50%{transform:translateX(14px) rotate(2.5deg)} }
        @keyframes laughAnim  { 0%,100%{transform:rotate(0)}  20%{transform:rotate(-3.5deg)} 50%{transform:rotate(3.5deg)} 80%{transform:rotate(-2deg)} }
        @keyframes bounceAnim { 0%,100%{transform:translateY(0) scale(1)}  35%{transform:translateY(-18px) scale(1.07)} 65%{transform:translateY(-7px) scale(1.03)} }
        @keyframes bgKen      { 0%{transform:scale(1) translateX(0)}  100%{transform:scale(1.07) translateX(-2%)} }
        @keyframes curBlink   { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes tapPulse   { 0%,100%{opacity:0.4;transform:translateX(0)} 50%{opacity:1;transform:translateX(5px)} }
        @keyframes shimAnim   { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes heartSel   { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-12px) scale(1.2)} }
        @keyframes cardEmoji  { 0%,100%{transform:translateY(0) rotate(-3deg)} 50%{transform:translateY(-8px) rotate(4deg)} }
        @keyframes eqBounce   { 0%{height:4px} 100%{height:16px} }
        .char-idle       { animation: idleBob    2.6s ease-in-out infinite; transform-origin: bottom center; }
        .char-lean       { animation: leanAnim   2.0s ease-in-out infinite; transform-origin: bottom center; }
        .char-laugh      { animation: laughAnim  0.5s ease-in-out infinite; transform-origin: bottom center; }
        .char-bounce     { animation: bounceAnim 0.85s ease-in-out infinite; transform-origin: bottom center; }
        .char-enter-left { animation: idleBob    2.6s ease-in-out infinite; transform-origin: bottom center; }
        .char-enter-right{ animation: idleBob    2.6s ease-in-out infinite; transform-origin: bottom center; }
      `}</style>

      <div className={styles.storyRoot} onClick={advance}>

        {/* BG */}
        <AnimatePresence mode="wait">
          <motion.div key={current.bg + (current.bgShift ?? 0)}
            className={styles.storyBgWrap}
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            transition={{ duration:0.7 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.bg} alt=""
              className={styles.storyBgImg}
              style={{ left:`${current.bgShift ?? 0}%`, animation:"bgKen 24s ease-in-out infinite alternate" }}
              aria-hidden="true"/>
            <div className={styles.storyBgOverlay}/>
          </motion.div>
        </AnimatePresence>

        {/* Particles */}
        <div className={styles.particleLayer} aria-hidden="true">
          <AnimatePresence>
            {particles.map(p => (
              <motion.span key={p.id}
                initial={{ opacity:0, y:0 }}
                animate={{ opacity:[0,1,1,0], y:-260 }}
                transition={{ duration:p.dur, ease:"easeOut" }}
                style={{ position:"absolute", bottom:"30%", left:`${p.x}%`, fontSize:p.size, pointerEvents:"none" }}>
                {p.e}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Top bar */}
        <div className={styles.storyTop}>
          <button className={styles.storyBackBtn}
            onClick={(e) => { e.stopPropagation(); onBack(); }}>
            ← Back
          </button>
          <div className={styles.storyProgressWrap}>
            <div className={styles.storyProgressTrack}>
              <div className={styles.storyProgressFill}
                style={{ width:`${((beat+1)/beats.length)*100}%` }}/>
            </div>
            <span className={styles.storyProgressText}>{beat+1}/{beats.length}</span>
          </div>
          <div className={styles.storySceneTag}>
            {sceneInfo.emoji} {sceneInfo.label}
          </div>
        </div>

        {/* Character */}
        <AnimatePresence mode="wait">
          <motion.div key={`${beat}-${current.img}`}
            className={styles.storyChar}
            style={charStyle(current.charPos)}
            initial={charInitial(current.charAnim)}
            animate={charAnimate(current.charAnim)}
            exit={{ opacity:0, scale:0.88 }}
            transition={{ type:"spring" as const, stiffness:65, damping:15 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.img} alt=""
              className={`char-${current.charAnim}`}
              style={{ width:"100%", height:"auto", filter:"drop-shadow(0 24px 60px rgba(0,0,0,0.55))", transformOrigin:"bottom center" }}
              aria-hidden="true"/>
          </motion.div>
        </AnimatePresence>

        {/* Music bar */}
        <div className={styles.musicBar} onClick={e => e.stopPropagation()}>
          <button className={styles.musicPlayBtn} onClick={toggle} aria-label={playing?"Pause":"Play"}>
            {playing ? "⏸" : "▶"}
          </button>
          <div className={styles.musicEq} aria-hidden="true">
            {[0,0.15,0.3,0.1].map((d,i)=>(
              <span key={i} className={`${styles.musicEqBar} ${playing && !muted ? styles.musicEqActive : ""}`}
                style={{ animationDelay:`${d}s` }}/>
            ))}
          </div>
          {tracks.length > 1 ? (
            <div className={styles.musicSwitchGroup} role="group" aria-label="Choose scene song">
              {tracks.map((option, idx) => (
                <button
                  key={option.src}
                  type="button"
                  className={`${styles.musicSwitchBtn} ${idx === trackIdx ? styles.musicSwitchActive : ""}`}
                  onClick={() => setTrackIdx(idx)}
                  aria-pressed={idx === trackIdx}
                >
                  {option.shortLabel}
                </button>
              ))}
            </div>
          ) : (
            <span className={styles.musicTitle}>
              {audioError ? `⚠️ Add public${track.src}` : track.title}
            </span>
          )}
          {tracks.length > 1 && audioError && (
            <span className={styles.musicTitle} title={`Add public${track.src}`}>
              ⚠️ Missing MP3
            </span>
          )}
          <button className={styles.musicMuteBtn} onClick={() => setMuted(m => !m)} aria-label={muted?"Unmute":"Mute"}>
            {muted ? "🔇" : "🔊"}
          </button>
          <input type="range" min={0} max={1} step={0.05}
            value={muted ? 0 : vol}
            className={styles.musicSlider}
            aria-label="Volume"
            onChange={e => { setVol(parseFloat(e.target.value)); if (parseFloat(e.target.value) > 0) setMuted(false); }}
          />
        </div>

        {/* Dialog zone */}
        <div className={styles.dialogZone}>

          {/* Mini Activity */}
          <AnimatePresence>
            {showActivity && current.activity && (
              <motion.div key="activity" className={styles.activityWrap}
                initial={{ opacity:0, y:24, scale:0.95 }}
                animate={{ opacity:1, y:0, scale:1 }}
                exit={{ opacity:0, y:12 }}
                transition={{ duration:0.4, ease:[0.34,1.56,0.64,1] }}
                onClick={e => e.stopPropagation()}>
                <InteractiveMiniActivity
                  type={current.activity}
                  onComplete={(result) => {
                    setActivityResult(result);
                    setShowActivity(false);
                    setBeat(b => b + 1);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dialog box */}
          <AnimatePresence mode="wait">
            {!showActivity && (
              <motion.div key={beat} className={styles.dialogBox}
                initial={{ y:28, opacity:0 }} animate={{ y:0, opacity:1 }}
                exit={{ y:-8, opacity:0 }} transition={{ duration:0.28 }}>

                {current.speaker !== "narrator" && (
                  <motion.div
                    initial={{ scale:0.65, opacity:0 }}
                    animate={{ scale:1, opacity:1 }}
                    transition={{ delay:0.08 }}
                    className={`${styles.speakerBadge} ${current.speaker==="boy" ? styles.speakerBoy : styles.speakerGirl}`}>
                    {current.speaker === "boy" ? "Harsh 💙" : "Astha 💕"}
                  </motion.div>
                )}

                <p className={`${styles.dialogText} ${current.speaker==="narrator" ? styles.narratorText : ""}`}>
                  {text}
                  {typing && <span className={styles.typeCursor}>|</span>}
                </p>

                <div className={styles.dialogFooter}>
                  {isLast && !typing && current.showVoucher ? (
                    <motion.button className={styles.continueBtn}
                      initial={{ opacity:0, scale:0.82 }}
                      animate={{ opacity:1, scale:1 }}
                      transition={{ delay:0.5 }}
                      onClick={(e) => { e.stopPropagation(); setShowVoucher(true); }}>
                      <span className={styles.continueBtnShimmer}/>
                      Reveal Your Date Pass → 🎟️
                    </motion.button>
                  ) : isLast && !typing && !current.showVoucher ? (
                    <motion.button className={styles.continueBtn}
                      initial={{ opacity:0, scale:0.82 }}
                      animate={{ opacity:1, scale:1 }}
                      transition={{ delay:0.5, type:"spring" as const, stiffness:60 }}
                      onClick={(e) => { e.stopPropagation(); router.push("/gift"); }}>
                      <span className={styles.continueBtnShimmer}/>
                      Continue to Your Gift → 🎁
                    </motion.button>
                  ) : !typing && !current.activity ? (
                    <span className={styles.tapHint}>tap to continue ▶</span>
                  ) : !typing && current.activity && !activityResult ? (
                    <span className={styles.tapHint}>tap to play mini game ✨</span>
                  ) : !typing ? (
                    <span className={styles.tapHint}>tap to continue ▶</span>
                  ) : null}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Scratch Voucher */}
        <AnimatePresence>
          {showVoucher && (
            <DateVoucherCard
              voucher={VOUCHERS[sceneId]}
              detailNote={activityResult}
              alreadyClaimed={claimedVouchers.has(sceneId)}
              onClaimed={(id) => setClaimedVouchers(c => new Set([...c, id]))}
              onBackToDates={() => { setShowVoucher(false); onBack(); }}
              onContinueToGift={() => router.push("/gift")}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════
   ROOT EXPORT
   ════════════════════════════════════════════════════════ */
export default function BreakTimeExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeScene, setActiveScene] = useState<SceneId | null>(null);
  const [visited, setVisited] = useState<Set<SceneId>>(new Set());

  useEffect(() => {
    const p = searchParams.get("scene");
    const valid: SceneId[] = ["temple","pani","terrace"];
    if (p && valid.includes(p as SceneId)) {
      setActiveScene(p as SceneId);
      setVisited(v => new Set([...v, p as SceneId]));
    } else {
      setActiveScene(null);
    }
  }, [searchParams]);

  const selectScene = useCallback((id: SceneId) => {
    setActiveScene(id);
    setVisited(v => new Set([...v, id]));
  }, []);

  const goBack = useCallback(() => {
    setActiveScene(null);
    if (searchParams.get("scene")) {
      router.replace("/break-time", { scroll: false });
    }
  }, [router, searchParams]);

  if (activeScene) return <StoryScreen key={activeScene} sceneId={activeScene} onBack={goBack}/>;
  return <SelectScreen onSelect={selectScene} visited={visited}/>;
}
