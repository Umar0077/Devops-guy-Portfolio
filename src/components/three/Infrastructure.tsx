"use client";

import { Pause, Play, Rotate3d } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./Infrastructure.module.css";

const Model = dynamic(() => import("./Model"), { ssr: false });

export default function Infrastructure() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const input = useRef({ horizontal: 0, vertical: 0, scroll: 0, turn: 0 });

  useEffect(() => {
    const node = wrapper.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const support = () => {
      const webgl = !motion.matches && !!document.createElement("canvas").getContext("webgl2");
      if (!webgl) setLoaded(false);
      setEnabled(webgl);
    };
    support();
    motion.addEventListener("change", support);
    let onscreen = true;
    const visibility = () => setVisible(onscreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      visibility();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", visibility);
    const drag = { id: -1, start: 0, origin: 0 };
    const start = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      node.setPointerCapture(e.pointerId);
      drag.id = e.pointerId;
      drag.start = e.clientX;
      drag.origin = input.current.turn;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId === drag.id) {
        input.current.turn = drag.origin + ((e.clientX - drag.start) / node.clientWidth) * 6;
      } else if (e.pointerType === "mouse") {
        input.current.horizontal = e.clientX / innerWidth - .5;
        input.current.vertical = e.clientY / innerHeight - .5;
      }
    };
    const stop = () => { drag.id = -1; };
    const scroll = () => { input.current.scroll = Math.min(scrollY / innerHeight, 1); };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    node.addEventListener("pointerdown", start);
    window.addEventListener("pointermove", move);
    node.addEventListener("lostpointercapture", stop);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", support);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", scroll);
      node.removeEventListener("pointerdown", start);
      window.removeEventListener("pointermove", move);
      node.removeEventListener("lostpointercapture", stop);
    };
  }, []);

  return (
    <>
      <div className={styles.stage} ref={wrapper} data-live={enabled && loaded}
        role="img" aria-label="Infrastructure Core, a 3D stack of three connected server modules">
        <div className={styles.scene}>
          <div className={styles.floor} aria-hidden="true" />
          <div className={styles.still} aria-hidden="true" />
          {enabled && <Model playing={visible && playing} input={input} onLoad={() => setLoaded(true)} />}
        </div>
      </div>
      {enabled && (
        <div className={styles.control}>
          <span><Rotate3d size={18} strokeWidth={1.5} />Drag to rotate</span>
          <button aria-label={playing ? "Pause 3D animation" : "Resume 3D animation"} type="button"
            onClick={() => setPlaying(p => !p)}>
            {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}
