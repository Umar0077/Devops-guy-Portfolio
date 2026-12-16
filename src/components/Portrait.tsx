"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/data/profile";
import styles from "./About.module.css";

export default function Portrait() {
  const figure = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const frame = stage.current!;
    const plane = mask.current!;
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = gsap.timeline({
        scrollTrigger: { trigger: frame, start: "top 94%", once: true },
      });
      reveal.from(grid.current, { opacity: 0, duration: .85, ease: "power2.out" })
      .fromTo(plane,
        { clipPath: "polygon(0 100%,100% 100%,100% 100%,0 100%)" },
        { clipPath: "polygon(0 -10%,100% 0%,100% 100%,0 100%)", duration: 1.23, ease: "power3.inOut", clearProps: "clipPath" },
        0
      ).fromTo(image.current, { scale: 1.095 }, {
        scale: 1, duration: 1.6, ease: "power3.out", clearProps: "transform",
      }, 0).from(figure.current!.querySelector("figcaption"), {
        y: 10, opacity: 0, duration: .55, ease: "power2.out",
      }, .67);

      gsap.timeline({
        scrollTrigger: { trigger: figure.current, start: "top bottom", end: "bottom top", scrub: .55 },
        defaults: { ease: "none" },
      }).fromTo(frame, { yPercent: 2 }, { yPercent: -2 }, 0)
        .fromTo(grid.current, { yPercent: -4 }, { yPercent: 4 }, 0);
    });

    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const pitch = gsap.quickTo(plane, "rotationX", { duration: .55, ease: "power3.out" });
      const yaw = gsap.quickTo(plane, "rotationY", { duration: .55, ease: "power3.out" });
      const move = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const rect = frame.getBoundingClientRect();
        pitch((.5 - (event.clientY - rect.top) / rect.height) * 5);
        yaw(((event.clientX - rect.left) / rect.width - .5) * 7);
      };
      const reset = () => { pitch(0); yaw(0); };
      frame.addEventListener("pointermove", move);
      frame.addEventListener("pointerleave", reset);
      frame.addEventListener("pointercancel", reset);
      return () => {
        frame.removeEventListener("pointermove", move);
        frame.removeEventListener("pointerleave", reset);
        frame.removeEventListener("pointercancel", reset);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <figure className={styles.portrait} ref={figure}>
      <div className={styles.stage} ref={stage}>
        <div className={styles.grid} ref={grid} aria-hidden="true"><i /><i /><i /></div>
        <div className={styles.print} ref={mask}>
          <div className={styles.zoom}>
            {/* Explicit local variants work on any static host, including with JavaScript disabled. */}
            <img
              ref={image}
              src="/images/altaf-khan-864.webp"
              srcSet={[360, 480, 720, 864].map(w => `/images/altaf-khan-${w}.webp ${w}w`).join(", ")}
              sizes="(max-width: 700px) min(76vw, 355px), (max-width: 1023px) 36vw, min(31vw, 456px, max(355px, 49svh))"
              width={864}
              height={1152}
              loading="lazy"
              decoding="async"
              alt="Altaf Khan, DevOps Engineer and Linux System Administrator, wearing a navy suit and tie in an office"
            />
          </div>
        </div>
      </div>
      <figcaption>
        <strong>{profile.name}</strong>
        <span>{profile.role}</span>
      </figcaption>
    </figure>
  );
}
