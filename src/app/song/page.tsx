"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

/* ═══════════════════════════════════════════════════
   SONG: Samjhawan — plays after the birthday letter
   Audio file: public/music/Samjhwa.mpeg
   ═══════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════
   SLIDES — 44 images mapped to song feel
   Each image shown for ~5-6 seconds
   ═══════════════════════════════════════════════════ */
interface Slide { src: string; caption: string; transition: "fade"|"zoom"|"slide-up"|"slide-left"; }

const SLIDES: Slide[] = [
  // Intro (0-20s) — gentle, meeting
  { src:"/videos/song-images/img30-girl-thinking.jpg",    caption:"Nuvvu naaku chaala special 💕",           transition:"fade" },
  { src:"/videos/song-images/img43-giving-flower.jpg",    caption:"Nee kosam... 🌸",                          transition:"zoom" },
  // Verse 1 (20-50s) — holding hands, care
  { src:"/videos/song-images/img03-icecream.jpg",         caption:"Chinna chinna moments chala miss avutunna 🍦", transition:"slide-left" },
  { src:"/videos/song-images/img02-shoelace.jpg",         caption:"Nee kosam anni chestanu 🥺",               transition:"fade" },
  { src:"/videos/song-images/img44-biu-hearts.jpg",       caption:"Nee smile naaku chaala istam 💕",          transition:"zoom" },
  { src:"/videos/song-images/img41-forehead-kiss.jpg",    caption:"Ila untav ante... 🥰",                     transition:"slide-up" },
  // Chorus 1 (50-80s) — joy, happiness
  { src:"/videos/song-images/img28-camera-photo.jpg",     caption:"Nee memory naalo pettukuntanu 📸",         transition:"zoom" },
  { src:"/videos/song-images/img16-selfie.jpg",           caption:"Mana selfie 😄💕",                         transition:"fade" },
  { src:"/videos/song-images/img09-heart-hands.jpg",      caption:"Naa heart neekedhi 💕",                    transition:"slide-up" },
  { src:"/videos/song-images/img22-xmas-together.jpg",    caption:"Anni moments neetone 🎄",                  transition:"zoom" },
  // Verse 2 (80-110s) — daily life love
  { src:"/videos/song-images/img14-feeding-popcorn.jpg",  caption:"Neetho share chesukuntanu 🍿",              transition:"slide-left" },
  { src:"/videos/song-images/img29-texting-each.jpg",     caption:"Nee message ki wait chestanu 📱",          transition:"fade" },
  { src:"/videos/song-images/img42-lying-looking.jpg",    caption:"Nee vallake ee happiness 🤍",              transition:"zoom" },
  { src:"/videos/song-images/img05-umbrella.jpg",         caption:"Nuvvu naa mundhu nuvvunte chalu ☂️",       transition:"slide-up" },
  // Chorus 2 (110-140s) — warmth, together
  { src:"/videos/song-images/img15-she-sleeps-on-him.jpg",caption:"Ee feeling... best undi 💕",               transition:"fade" },
  { src:"/videos/song-images/img13-sofa-cuddle.jpg",      caption:"Neetho undadam best feeling undi 🛋️",     transition:"zoom" },
  { src:"/videos/song-images/img24-hug-sit.jpg",          caption:"Ila eppudu ila untamu 🤍",                 transition:"slide-left" },
  { src:"/videos/song-images/img27-hug-cat.jpg",          caption:"Neetho undi chaalu... 🌸",                 transition:"slide-up" },
  // Bridge (140-170s) — special moments
  { src:"/videos/song-images/img11-hairclip.jpg",         caption:"Chinna chinna care... 🌸",                 transition:"fade" },
  { src:"/videos/song-images/img07-suitcase.jpg",         caption:"Ekkadiki vellinaa neetone 😄",             transition:"zoom" },
  { src:"/videos/song-images/img33-scooter1.jpg",         caption:"Neetho ride cheyyadam chaala istam 🛵",    transition:"slide-left" },
  { src:"/videos/song-images/img34-scooter2.jpg",         caption:"Nuvvu vennunte chalu 💕",                  transition:"slide-up" },
  // Pre-chorus (170-200s) — emotional
  { src:"/videos/song-images/img26-flowers-offer.jpg",    caption:"Nee kosam phullo teestuanu 🌸",            transition:"fade" },
  { src:"/videos/song-images/img04-flowers-stairs.jpg",   caption:"Nee daari lo nenu unnanu 🌺",              transition:"zoom" },
  { src:"/videos/song-images/img12-flowers-bench.jpg",    caption:"Nuvvu naaku chaala special 💐",            transition:"slide-up" },
  { src:"/videos/song-images/img23-nose-kiss.jpg",        caption:"Nee dhaggara undadam chaala istam 🥺",    transition:"slide-left" },
  // Final chorus (200-230s) — forever together
  { src:"/videos/song-images/img35-hug-dog.jpg",          caption:"Neetho undi chaalu... ❤️",                 transition:"fade" },
  { src:"/videos/song-images/img20-cuddle-sitting.jpg",   caption:"Ila eppudu ila untamu 🤍",                 transition:"zoom" },
  { src:"/videos/song-images/img10-sitting-together.jpg", caption:"Neetho anni share chesukuntanu 🌙",        transition:"slide-up" },
  { src:"/videos/song-images/img17-looking-at-eachother.jpg",caption:"Nee kalla choodatam chaala istam 👀💕", transition:"fade" },
  // Outro (230-250s) — forever
  { src:"/videos/song-images/img06-sitting-flower.jpg",   caption:"Neetho undi chaalu... 🌼",                 transition:"slide-left" },
  { src:"/videos/song-images/img21-swings.jpg",           caption:"Ila eppudu ila untamu 🌸",                 transition:"zoom" },
  { src:"/videos/song-images/img19-heart-drop.jpg",       caption:"Naa heart neekedhi... ❤️",                 transition:"slide-up" },
  { src:"/videos/song-images/img01-teddy.jpg",            caption:"Nuvvu naa little Delulu laane untav 🧸💕", transition:"fade" },
];

/* ═══════════════════════════════════════════════════
   DATE OPTIONS shown after song ends
   ═══════════════════════════════════════════════════ */
const DATES = [
  { id:"temple",  emoji:"🛕", label:"Temple Date",    desc:"Pradakshana at Narasimha Swami Temple 🙏", bg:"linear-gradient(145deg,#fffbeb,#fde68a,#ffe4e6)", border:"rgba(251,191,36,0.6)", light:false },
  { id:"pani",    emoji:"🍜", label:"Pani Puri Date", desc:"Evening street — he feeds you every puri 🥺💕", bg:"linear-gradient(145deg,#faf5ff,#ede9fe,#fce7f3)", border:"rgba(167,139,250,0.6)", light:false },
  { id:"terrace", emoji:"🌙", label:"Something Else", desc:"Moonlit terrace — talking, laughing, lap nap 💕", bg:"linear-gradient(145deg,#0f0a24,#1a0a2e,#2d1b4e)", border:"rgba(129,140,248,0.7)", light:true },
];

/* ═══════════════════════════════════════════════════
   TRANSITION VARIANTS
   ═══════════════════════════════════════════════════ */
type TxVariant = { opacity: number; scale?: number; y?: number; x?: number };
interface TxConfig { initial: TxVariant; animate: TxVariant; exit: TxVariant; }

const TX: Record<Slide["transition"], TxConfig> = {
  "fade":       { initial:{opacity:0,scale:1.04},     animate:{opacity:1,scale:1},     exit:{opacity:0,scale:0.97} },
  "zoom":       { initial:{opacity:0,scale:0.82},     animate:{opacity:1,scale:1},     exit:{opacity:0,scale:1.06} },
  "slide-up":   { initial:{opacity:0,y:60,scale:0.96},animate:{opacity:1,y:0,scale:1}, exit:{opacity:0,y:-40} },
  "slide-left": { initial:{opacity:0,x:80,scale:0.97},animate:{opacity:1,x:0,scale:1}, exit:{opacity:0,x:-60} },
};

/* ═══════════════════════════════════════════════════
   FLOATING HEARTS
   ═══════════════════════════════════════════════════ */
function Hearts() {
  return (
    <div style={{position:"absolute",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:4}}>
      {Array.from({length:12},(_,i)=>(
        <motion.span key={i}
          style={{position:"absolute",bottom:"-5%",left:`${4+i*8}%`,fontSize:`${14+(i%3)*7}px`}}
          animate={{y:[0,-(260+i*22)],opacity:[0,0.9,0.9,0]}}
          transition={{duration:5+i*0.6,delay:i*0.9,repeat:Infinity,ease:"easeOut"}}>
          {["💕","❤️","💖","💗","🌸","✨","💞"][i%7]}
        </motion.span>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════════ */
export default function SongPage() {
  const router   = useRouter();
  const audioRef = useRef<HTMLAudioElement|null>(null);
  const rafRef   = useRef<number>(0);

  const [phase,       setPhase]      = useState<"intro"|"playing"|"ended">("intro");
  const [playing,     setPlaying]    = useState(false);
  const [audioError,  setAudioError] = useState(false);
  const [curTime,     setCurTime]    = useState(0);
  const [duration,    setDuration]   = useState(250);
  const [slideIdx,    setSlideIdx]   = useState(0);

  /* RAF tick */
  const startRaf = useCallback(()=>{
    cancelAnimationFrame(rafRef.current);
    function step(){
      const a = audioRef.current;
      if(!a) return;
      const t = a.currentTime;
      setCurTime(t);

      // Slide advance — each slide ~7.5s = 250/33 slides
      const newSlide = Math.min(SLIDES.length-1, Math.floor(t / (a.duration||250) * SLIDES.length));
      setSlideIdx(newSlide);

      rafRef.current = requestAnimationFrame(step);
    }
    rafRef.current = requestAnimationFrame(step);
  },[]);

  const stopAudio = useCallback(()=>{
    cancelAnimationFrame(rafRef.current);
    const prev = audioRef.current;
    if(prev){
      prev.pause();
      prev.src = "";
      audioRef.current = null;
    }
  },[]);

  const start = useCallback(async(auto = false)=>{
    window.__musicPlayer?.pause("song");
    stopAudio();
    setAudioError(false);

    const a = new Audio("/music/Samjhwa.mpeg");
    a.loop = false;
    a.volume = 0.65;
    audioRef.current = a;

    const handleLoadedMetadata = () => setDuration(a.duration);
    const handleError = () => {
      if (audioRef.current !== a) return;
      setPlaying(false);
      setAudioError(true);
      cancelAnimationFrame(rafRef.current);
      window.__musicPlayer?.resume("song", { allowCurrentRoute: true });
    };
    const handleEnded = () => {
      if (audioRef.current !== a) return;
      setPlaying(false);
      cancelAnimationFrame(rafRef.current);
      setPhase("ended");
      window.__musicPlayer?.resume("song", { allowCurrentRoute: true });
    };
    const handlePlay = () => {
      if (audioRef.current !== a) return;
      window.__musicPlayer?.pause("song");
      setAudioError(false);
      setPlaying(true);
      setPhase("playing");
      startRaf();
    };
    const handlePause = () => {
      if (audioRef.current !== a) return;
      if (a.ended) return;
      setPlaying(false);
    };

    a.addEventListener("loadedmetadata", handleLoadedMetadata);
    a.addEventListener("error", handleError);
    a.addEventListener("ended", handleEnded);
    a.addEventListener("play", handlePlay);
    a.addEventListener("pause", handlePause);

    if (!auto) {
      setPhase("playing");
    }

    try{
      await a.play();
    }catch{
      if (audioRef.current !== a) return;
      setPlaying(false);
      if (a.error) setAudioError(true);
    }
  },[startRaf, stopAudio]);

  const togglePlay = useCallback(()=>{
    const a=audioRef.current; if(!a) return;
    if(playing){ a.pause(); setPlaying(false); cancelAnimationFrame(rafRef.current); }
    else{
      window.__musicPlayer?.pause("song");
      a.play()
        .then(()=>{ setAudioError(false); setPlaying(true); startRaf(); })
        .catch(()=>{
          setPlaying(false);
          if (a.error) setAudioError(true);
        });
    }
  },[playing,startRaf]);

  const skipToEnd = useCallback(()=>{
    stopAudio();
    setPlaying(false); setPhase("ended");
    window.__musicPlayer?.resume("song", { allowCurrentRoute: true });
  },[stopAudio]);

  /* Auto-start Samjhawan immediately after entering from the birthday letter */
  useEffect(()=>{
    window.__musicPlayer?.pause("song");
    let cancelled = false;
    const a = new Audio("/music/Samjhwa.mpeg");
    a.loop = false;
    a.volume = 0.65;
    audioRef.current = a;

    const handleLoadedMetadata = () => {
      if (!cancelled) setDuration(a.duration);
    };
    const handleError = () => {
      if (cancelled || audioRef.current !== a) return;
      setPlaying(false);
      setAudioError(true);
      cancelAnimationFrame(rafRef.current);
      window.__musicPlayer?.resume("song", { allowCurrentRoute: true });
    };
    const handleEnded = () => {
      if (cancelled || audioRef.current !== a) return;
      setPlaying(false);
      cancelAnimationFrame(rafRef.current);
      setPhase("ended");
      window.__musicPlayer?.resume("song", { allowCurrentRoute: true });
    };
    const handlePlay = () => {
      if (cancelled || audioRef.current !== a) return;
      window.__musicPlayer?.pause("song");
      setAudioError(false);
      setPlaying(true);
      setPhase("playing");
      startRaf();
    };
    const handlePause = () => {
      if (cancelled || audioRef.current !== a) return;
      if (a.ended) return;
      setPlaying(false);
    };

    a.addEventListener("loadedmetadata", handleLoadedMetadata);
    a.addEventListener("error", handleError);
    a.addEventListener("ended", handleEnded);
    a.addEventListener("play", handlePlay);
    a.addEventListener("pause", handlePause);

    a.play().catch(()=>{
      if (cancelled || audioRef.current !== a) return;
      setPlaying(false);
      if (a.error) setAudioError(true);
    });

    return ()=>{
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      a.removeEventListener("loadedmetadata", handleLoadedMetadata);
      a.removeEventListener("error", handleError);
      a.removeEventListener("ended", handleEnded);
      a.removeEventListener("play", handlePlay);
      a.removeEventListener("pause", handlePause);
      a.pause();
      a.src = "";
      if (audioRef.current === a) audioRef.current = null;
      window.__musicPlayer?.resume("song");
    };
  },[startRaf]);

  const progress = curTime/(duration||250);
  const curSlide = SLIDES[slideIdx];
  const tx       = TX[curSlide.transition];
  const minSec   = `${Math.floor(curTime/60)}:${String(Math.floor(curTime%60)).padStart(2,"0")}`;
  const durSec   = `${Math.floor(duration/60)}:${String(Math.floor(duration%60)).padStart(2,"0")}`;

  /* ═══════ INTRO ═══════ */
  if(phase==="intro") return (
    <div style={{
      position:"fixed",inset:0,zIndex:9999,
      background:"linear-gradient(160deg,#fff0f8,#ffe8f5,#f3e8ff)",
      display:"flex",flexDirection:"column",alignItems:"center",
      justifyContent:"center",gap:"1.6rem",padding:"1.5rem",
      fontFamily:"var(--font-baloo),sans-serif",overflow:"hidden",
    }}>
      <div style={{position:"absolute",top:"-80px",left:"-80px",width:"320px",height:"320px",borderRadius:"50%",
        background:"radial-gradient(circle,rgba(249,123,184,0.22),transparent 70%)",filter:"blur(40px)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"-80px",right:"-80px",width:"360px",height:"360px",borderRadius:"50%",
        background:"radial-gradient(circle,rgba(169,142,255,0.18),transparent 70%)",filter:"blur(40px)",pointerEvents:"none"}}/>

      <motion.div initial={{opacity:0,scale:0.82,y:24}} animate={{opacity:1,scale:1,y:0}}
        transition={{duration:0.75,ease:[0.34,1.56,0.64,1]}}>
        <motion.div animate={{y:[0,-12,0]}} transition={{duration:3.6,repeat:Infinity,ease:"easeInOut"}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/videos/song-images/img41-forehead-kiss.jpg" alt=""
            style={{
              width:"clamp(200px,52vw,300px)",height:"auto",
              borderRadius:"1.8rem",display:"block",margin:"0 auto",
              boxShadow:"0 24px 64px rgba(180,40,100,0.22),0 0 0 3px rgba(249,123,184,0.25)",
              background:"white",
            }}/>
        </motion.div>
      </motion.div>

      <motion.div style={{textAlign:"center",zIndex:2}} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}}>
        <p style={{margin:"0 0 0.3rem",fontFamily:"var(--font-patrick),cursive",fontSize:"0.95rem",color:"#b05080"}}>
          🎵 Samjhawan · Arijit Singh & Shreya Ghoshal
        </p>
        <h1 style={{margin:"0 0 0.3rem",fontSize:"clamp(2rem,6vw,3rem)",fontWeight:800,color:"#5a1030",lineHeight:1.1}}>
          Samjhawan
        </h1>
        <p style={{margin:0,fontFamily:"var(--font-patrick),cursive",fontSize:"1rem",color:"#9d4060"}}>
          Oka special song... nee kosam 💕
        </p>
      </motion.div>

      <motion.div style={{position:"relative",zIndex:2}} initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}}
        transition={{delay:0.5,type:"spring",stiffness:60}}>
        {["💕","🌸","✨","💖"].map((e,i)=>(
          <motion.span key={i} style={{
            position:"absolute",fontSize:"1.3rem",pointerEvents:"none",
            top:i<2?"-30px":"auto",bottom:i>=2?"-30px":"auto",
            left:i%2===0?`${-20+i*8}px`:"auto",right:i%2!==0?`${-20+i*8}px`:"auto",
          }}
            animate={{y:[0,-10,0],rotate:[-5,5,-5]}} transition={{duration:2.4+i*0.3,repeat:Infinity,delay:i*0.4}}>
            {e}
          </motion.span>
        ))}
        <motion.button onClick={() => start(false)} whileHover={{scale:1.08}} whileTap={{scale:0.95}}
          style={{
            position:"relative",display:"flex",alignItems:"center",gap:"0.6rem",
            padding:"1rem 2.6rem",border:"none",borderRadius:"999px",
            background:"linear-gradient(135deg,#f97bb8,#e91e78)",
            color:"white",fontSize:"1.15rem",fontWeight:800,cursor:"pointer",
            fontFamily:"var(--font-baloo),sans-serif",
            boxShadow:"0 8px 32px rgba(233,30,120,0.5)",overflow:"hidden",
          }}>
          <motion.span style={{
            position:"absolute",inset:0,
            background:"linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.35) 50%,transparent 70%)",
            backgroundSize:"200% 100%",
          }}
            animate={{backgroundPosition:["-200% center","200% center"]}}
            transition={{duration:2.2,repeat:Infinity,ease:"linear"}}/>
          ▶&nbsp;&nbsp;Play Song 🎵
        </motion.button>
      </motion.div>

      {audioError ? (
        <div style={{textAlign:"center",zIndex:2,display:"flex",flexDirection:"column",alignItems:"center",gap:"0.55rem"}}>
          <p style={{margin:0,fontFamily:"var(--font-patrick),cursive",fontSize:"0.84rem",color:"#b05080"}}>
            ⚠️ Audio file missing: add public/music/Samjhwa.mpeg
          </p>
          <button onClick={skipToEnd} style={{
            background:"rgba(255,255,255,0.8)",border:"1px solid rgba(249,123,184,0.45)",
            borderRadius:"999px",padding:"0.35rem 1rem",
            fontFamily:"var(--font-baloo),sans-serif",fontWeight:700,
            fontSize:"0.78rem",color:"#9d4060",cursor:"pointer",
          }}>Skip →</button>
        </div>
      ) : (
        <motion.p style={{fontFamily:"var(--font-patrick),cursive",fontSize:"0.82rem",color:"#c0809a",zIndex:2}}
          initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.8}}>
          🔊 Volume up chesuko 💕
        </motion.p>
      )}
    </div>
  );

  /* ═══════ ENDED ═══════ */
  if(phase==="ended") return (
    <div style={{
      position:"fixed",inset:0,zIndex:9999,overflow:"hidden",
      background:"linear-gradient(160deg,#fff0f8,#ffe8f5,#f3e8ff)",
      fontFamily:"var(--font-baloo),sans-serif",
      display:"flex",flexDirection:"column",alignItems:"center",
      justifyContent:"center",padding:"1.5rem",gap:"1.3rem",
    }}>
      <div style={{position:"absolute",top:"-100px",left:"-100px",width:"380px",height:"380px",
        borderRadius:"50%",background:"radial-gradient(circle,rgba(249,123,184,0.2),transparent 70%)",
        filter:"blur(50px)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"-100px",right:"-100px",width:"420px",height:"420px",
        borderRadius:"50%",background:"radial-gradient(circle,rgba(169,142,255,0.16),transparent 70%)",
        filter:"blur(50px)",pointerEvents:"none"}}/>

      {["💕","💖","🌸","❤️","✨","💗"].map((e,i)=>(
        <motion.span key={i} style={{
          position:"absolute",fontSize:`${1+i%2*0.4}rem`,pointerEvents:"none",
          top:`${10+i*13}%`,left:i%2===0?`${3+i*4}%`:"auto",right:i%2!==0?`${3+i*4}%`:"auto",
        }}
          animate={{y:[0,-14,0],opacity:[0.5,1,0.5]}} transition={{duration:3+i*0.4,repeat:Infinity,delay:i*0.5}}>
          {e}
        </motion.span>
      ))}

      <motion.div initial={{opacity:0,scale:0.85,y:16}} animate={{opacity:1,scale:1,y:0}}
        transition={{duration:0.65,ease:[0.34,1.56,0.64,1]}}>
        <motion.div animate={{y:[0,-10,0]}} transition={{duration:3.4,repeat:Infinity,ease:"easeInOut"}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/videos/song-images/img44-biu-hearts.jpg" alt=""
            style={{
              width:"clamp(140px,36vw,210px)",height:"auto",display:"block",margin:"0 auto",
              borderRadius:"1.5rem",objectFit:"cover",
              boxShadow:"0 16px 48px rgba(180,40,100,0.22)",
              border:"2.5px solid rgba(249,123,184,0.3)",background:"white",
            }}/>
        </motion.div>
      </motion.div>

      <motion.div style={{textAlign:"center",zIndex:2}} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
        <p style={{margin:"0 0 0.2rem",fontSize:"2rem"}}>🥺</p>
        <h2 style={{margin:"0 0 0.3rem",fontSize:"clamp(1.3rem,4vw,1.8rem)",fontWeight:800,color:"#5a1030"}}>
          Ee song nee kosam... 💕
        </h2>
        <p style={{margin:0,fontFamily:"var(--font-patrick),cursive",
          fontSize:"clamp(0.95rem,2.3vw,1.1rem)",color:"#8f325a",lineHeight:1.5}}>
          Oka chinna break teesukundama?<br/>
          <span style={{color:"#b05080",fontSize:"0.9em"}}>Ekkadi ki velladdam? 🌸</span>
        </p>
      </motion.div>

      <div style={{width:"100%",maxWidth:"680px",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"0.85rem",zIndex:2}}>
        {DATES.map((d,i)=>(
          <motion.button key={d.id}
            onClick={()=>router.push(`/break-time?scene=${d.id}`)}
            initial={{opacity:0,y:22}} animate={{opacity:1,y:0}}
            transition={{delay:0.3+i*0.12}}
            whileHover={{y:-7,scale:1.05}} whileTap={{scale:0.97}}
            style={{
              display:"flex",flexDirection:"column",alignItems:"center",gap:"0.4rem",
              padding:"1.2rem 0.75rem",border:`1.5px solid ${d.border}`,
              borderRadius:"1.4rem",background:d.bg,
              cursor:"pointer",textAlign:"center",
              boxShadow:"0 8px 24px rgba(107,32,70,0.1)",
              fontFamily:"var(--font-baloo),sans-serif",
              position:"relative",overflow:"hidden",
            }}>
            <motion.span style={{
              position:"absolute",inset:0,
              background:"linear-gradient(110deg,transparent 30%,rgba(255,255,255,0.4) 50%,transparent 70%)",
              backgroundSize:"200% 100%",
            }}
              animate={{backgroundPosition:["-200% center","200% center"]}}
              transition={{duration:3.2,repeat:Infinity,ease:"linear"}}/>
            <motion.span style={{fontSize:"2.2rem",lineHeight:1}}
              animate={{y:[0,-6,0],rotate:[-3,3,-3]}}
              transition={{duration:2.8+i*0.3,repeat:Infinity,delay:i*0.4}}>
              {d.emoji}
            </motion.span>
            <span style={{fontSize:"0.95rem",fontWeight:800,color:d.light?"#c4b5fd":"var(--pink-text)"}}>{d.label}</span>
            <p style={{margin:0,fontSize:"0.72rem",lineHeight:1.4,color:d.light?"#a78bfa":"var(--pink-text-muted)"}}>{d.desc}</p>
          </motion.button>
        ))}
      </div>

      <motion.button onClick={()=>router.push("/gift")}
        initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.7}}
        whileHover={{scale:1.04}} whileTap={{scale:0.96}}
        style={{
          position:"relative",padding:"0.75rem 2rem",border:"none",borderRadius:"999px",
          background:"linear-gradient(135deg,#f97bb8,#e91e78)",
          color:"white",fontSize:"0.9rem",fontWeight:800,
          cursor:"pointer",fontFamily:"var(--font-baloo),sans-serif",
          boxShadow:"0 6px 24px rgba(233,30,120,0.4)",overflow:"hidden",zIndex:2,
        }}>
        <motion.span style={{
          position:"absolute",inset:0,
          background:"linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.35) 50%,transparent 70%)",
          backgroundSize:"200% 100%",
        }}
          animate={{backgroundPosition:["-200% center","200% center"]}}
          transition={{duration:2.2,repeat:Infinity,ease:"linear"}}/>
        Skip to Gift → 🎁
      </motion.button>
    </div>
  );

  /* ═══════ PLAYING ═══════ */
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:9999,overflow:"hidden",
      background:"#fdf5f9",fontFamily:"var(--font-baloo),sans-serif",
      display:"flex",flexDirection:"column",
    }}>
      {/* Blurred background */}
      <AnimatePresence mode="wait">
        <motion.div key={`bg-${slideIdx}`}
          initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          transition={{duration:1.5}}
          style={{
            position:"absolute",inset:0,zIndex:0,
            backgroundImage:`url(${curSlide.src})`,
            backgroundSize:"cover",backgroundPosition:"center",
            filter:"blur(36px) brightness(1.1) saturate(0.5)",
            transform:"scale(1.12)",
          }}/>
      </AnimatePresence>
      <div style={{
        position:"absolute",inset:0,zIndex:1,
        background:"linear-gradient(to bottom,rgba(255,240,250,0.55) 0%,rgba(255,255,255,0.3) 40%,rgba(255,228,245,0.72) 100%)",
      }}/>

      <Hearts/>

      {/* Top bar */}
      <div style={{
        position:"relative",zIndex:10,display:"flex",alignItems:"center",
        justifyContent:"space-between",padding:"0.85rem 1.3rem",
        background:"linear-gradient(to bottom,rgba(255,240,250,0.92),transparent)",
      }}>
        <button onClick={()=>{stopAudio();router.back();}} style={{
          background:"rgba(255,255,255,0.78)",border:"1px solid rgba(249,123,184,0.4)",
          borderRadius:"999px",padding:"0.38rem 0.9rem",
          fontFamily:"var(--font-baloo),sans-serif",fontWeight:700,
          color:"#7a2048",cursor:"pointer",fontSize:"0.82rem",backdropFilter:"blur(8px)",
        }}>← Back</button>

        <div style={{textAlign:"center"}}>
          <p style={{margin:0,fontSize:"0.7rem",color:"#b05080",fontFamily:"var(--font-patrick),cursive"}}>🎵 Humpty Sharma Ki Dulhania</p>
          <p style={{margin:0,fontWeight:800,fontSize:"1.05rem",color:"#5a1030"}}>Samjhawan</p>
        </div>

        <div style={{display:"flex",gap:"0.4rem"}}>
          <button onClick={togglePlay} style={{
            background:"rgba(255,255,255,0.78)",border:"1px solid rgba(249,123,184,0.4)",
            borderRadius:"999px",width:"36px",height:"36px",
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:"0.95rem",cursor:"pointer",color:"#e91e78",backdropFilter:"blur(8px)",
          }}>{playing?"⏸":"▶"}</button>
          <button onClick={skipToEnd} style={{
            background:"rgba(255,255,255,0.78)",border:"1px solid rgba(249,123,184,0.4)",
            borderRadius:"999px",padding:"0 0.7rem",height:"36px",
            fontFamily:"var(--font-baloo),sans-serif",fontWeight:700,
            fontSize:"0.72rem",color:"#9d4060",cursor:"pointer",backdropFilter:"blur(8px)",
          }}>Skip →</button>
        </div>
      </div>

      {/* ── MAIN IMAGE — centered with beautiful transitions ── */}
      <div style={{
        position:"relative",zIndex:5,flex:1,
        display:"flex",alignItems:"center",justifyContent:"center",
        padding:"0.4rem 1rem",
      }}>
        <AnimatePresence mode="wait">
          <motion.div key={slideIdx}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            initial={tx.initial as any}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            animate={tx.animate as any}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            exit={tx.exit as any}
            transition={{duration:0.75,ease:[0.34,1.56,0.64,1] as [number,number,number,number]}}
            style={{
              textAlign:"center",width:"100%",
              display:"flex",flexDirection:"column",alignItems:"center",
            }}>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={curSlide.src} alt=""
              style={{
                display:"block",
                maxWidth:"clamp(220px,58vw,380px)",
                maxHeight:"50vh",
                width:"auto",
                height:"auto",
                objectFit:"contain",
                borderRadius:"1.6rem",
                margin:"0 auto",
                boxShadow:"0 24px 64px rgba(180,40,100,0.24),0 0 0 3px rgba(249,123,184,0.22)",
                background:"white",
              }}/>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── PROGRESS BAR ── */}
      <div style={{position:"relative",zIndex:6,padding:"0 1.4rem 0.6rem"}}>
        {audioError && (
          <p style={{
            margin:"0 0 0.45rem",textAlign:"center",
            fontFamily:"var(--font-patrick),cursive",fontSize:"0.8rem",color:"#b05080",
          }}>
            ⚠️ Audio file missing: add public/music/Samjhwa.mpeg
          </p>
        )}
        <div style={{height:"5px",background:"rgba(180,80,120,0.2)",borderRadius:"999px",overflow:"hidden"}}>
          <motion.div
            style={{height:"100%",background:"linear-gradient(90deg,#f97bb8,#e91e78)",borderRadius:"999px"}}
            animate={{width:`${progress*100}%`}}
            transition={{ease:"linear",duration:0.5}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:"0.28rem"}}>
          <span style={{fontSize:"0.7rem",color:"#b08090"}}>{minSec}</span>
          <span style={{fontSize:"0.7rem",color:"#b08090"}}>{durSec}</span>
        </div>
      </div>

      {/* ── SLIDE DOTS ── */}
      <div style={{
        position:"relative",zIndex:6,
        display:"flex",justifyContent:"center",gap:"4px",
        padding:"0 1rem 0.9rem",flexWrap:"wrap",maxWidth:"300px",margin:"0 auto",
      }}>
        {SLIDES.map((_,i)=>(
          <div key={i} style={{
            width:i===slideIdx?"16px":"5px",height:"5px",
            borderRadius:"999px",
            background:i===slideIdx?"#e91e78":i<slideIdx?"rgba(233,30,120,0.4)":"rgba(180,80,120,0.25)",
            transition:"all 0.4s ease",
          }}/>
        ))}
      </div>
    </div>
  );
}
