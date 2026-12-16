"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import styles from "./Header.module.css";

const links = ["Home", "About", "Expertise", "Experience", "Projects", "Contact"];

export default function Header() {
  const [active, setActive] = useState("Home");
  const [expanded, setExpanded] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links.map(name => document.getElementById(name.toLowerCase())!);
    const bar = header.current!;
    const sync = () => {
      const height = document.documentElement.scrollHeight - innerHeight;
      bar.dataset.scrolled = String(scrollY > 10);
      bar.style.setProperty("--progress", String(scrollY / Math.max(height, 1)));
      let index = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= innerHeight * .35) index = i;
      });
      setActive(scrollY >= height - 2 ? "Contact" : links[index]);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || toggle.current?.getAttribute("aria-expanded") !== "true") return;
      setExpanded(false);
      toggle.current?.focus();
    };
    const outside = (e: Event) => {
      if (!bar.contains(e.target as Node)) setExpanded(false);
    };
    const resize = () => { if (innerWidth > 930) setExpanded(false); sync(); };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", resize);
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  return (
    <header ref={header} className={styles.header} data-expanded={expanded}
      onClick={event => { if ((event.target as Element).closest("a")) setExpanded(false); }}>
      <div className={`wrap ${styles.inner}`}>
        <Brand />
        <button className={styles.toggle} onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded} aria-label={expanded ? "Close navigation" : "Open navigation"} aria-controls="main-nav">
          {expanded ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={styles.links} aria-label="Main">
          {links.map(link => (
            <a key={link} href={`#${link.toLowerCase()}`} aria-current={link === active ? "location" : undefined}>
              {link}
            </a>
          ))}
        </nav>
        <a className={styles.connect} href="#contact">Let’s Connect <ArrowUpRight size={17} aria-hidden /></a>
      </div>
    </header>
  );
}
