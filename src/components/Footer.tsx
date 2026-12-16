"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/data/profile";
import SocialLinks from "./SocialLinks";
import styles from "./Footer.module.css";

export default function Footer() {
  const footer = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const bar = footer.current!;
      // Reveal whole words so the connected Nastaliq letterforms remain intact.
      gsap.timeline({
        scrollTrigger: { trigger: bar, start: "top 97%", once: true },
        defaults: { ease: "power3.out" },
      })
        .from(bar.querySelector(`.${styles.divider}`), { scaleX: 0, duration: 1.05 }, 0)
        .from(bar.querySelectorAll("[data-signature]"), {
          opacity: 0, y: 16, clipPath: "inset(100% -10% 0%)",
          duration: .94, stagger: .09, clearProps: "opacity,transform,clipPath",
        }, .12);
    });
    return () => media.revert();
  }, []);

  return (
    <footer className={styles.footer} ref={footer}>
      <div className={`wrap ${styles.bar}`}>
        <div className={styles.divider} aria-hidden="true" />
        <a href="#home" aria-label="Altaf Khan home" className={styles.english}>
          <span data-signature="">{profile.name.toUpperCase()}</span>
        </a>
        <div className={styles.center}>
          <SocialLinks backToTop />
          <small>© {new Date().getFullYear()} {profile.name}</small>
        </div>
        <span className={styles.urdu} data-signature="" lang="ur" dir="rtl">{profile.nameUrdu}</span>
      </div>
    </footer>
  );
}
