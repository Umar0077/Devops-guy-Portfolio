"use client";

import { useEffect, useId, useRef, type PointerEvent, type SyntheticEvent } from "react";
import * as linkedin from "@fortawesome/free-brands-svg-icons/faLinkedin";
import * as github from "@fortawesome/free-brands-svg-icons/faGithub";
import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import styles from "./SocialLinks.module.css";

const networks = [
  { name: "LinkedIn", url: profile.linkedIn, logo: linkedin },
  { name: "GitHub", url: profile.github, logo: github },
];

function follow(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse") return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  if (event.clientY < rect.top) return;
  link.style.setProperty("--mx", `${(event.clientX - rect.left - rect.width / 2) * .17}px`);
  link.style.setProperty("--my", `${(event.clientY - rect.top - rect.height / 2) * .17}px`);
}

function release(event: PointerEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  link.style.removeProperty("--mx");
  link.style.removeProperty("--my");
}

function showTooltip(event: SyntheticEvent<HTMLAnchorElement>) {
  delete event.currentTarget.dataset.dismissed;
}

export default function SocialLinks({ backToTop = false }: { backToTop?: boolean }) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A hovered tooltip can be open while keyboard focus is elsewhere.
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      group.current?.querySelectorAll<HTMLElement>("a:hover, a:focus-visible")
        .forEach(link => { link.dataset.dismissed = "true"; });
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, []);

  return (
    <div className={styles.links} ref={group} role="group" aria-label="Social profiles">
      {networks.map(({ name, url, logo }) => {
        const tip = `${id}-${name}`;
        return (
          <a key={name} className={styles.link} href={url} target="_blank" rel="noopener noreferrer"
            aria-label={`${profile.name} on ${name}`} aria-describedby={tip}
            onPointerMove={follow} onPointerLeave={release} onPointerCancel={release}
            onPointerEnter={showTooltip} onFocus={showTooltip}>
            <span className={styles.icon}>
              <svg aria-hidden="true" width="20" height="20" viewBox={`0 0 ${logo.width} ${logo.height}`} fill="currentColor">
                <path d={logo.svgPathData} />
              </svg>
            </span>
            <span className={styles.tooltip} role="tooltip" id={tip}>{name} · Opens in a new tab</span>
          </a>
        );
      })}
      {backToTop && (
        <a className={styles.link} href="#home" aria-label="Back to top"
          onPointerEnter={showTooltip} onFocus={showTooltip}>
          <span className={styles.icon}><ArrowUp size={19} aria-hidden /></span>
          <span className={styles.tooltip} aria-hidden="true">Back to top</span>
        </a>
      )}
    </div>
  );
}
