"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  ArrowUpRight, CalendarDays, Clock3, MessageSquareMore, Users, Wallet, X,
} from "lucide-react";
import { disciplines, projects, roles } from "../data/work";
import styles from "./Work.module.css";

type Project = (typeof projects)[number];

function lightCard({ currentTarget: card, clientX, clientY, pointerType }: PointerEvent) {
  if (pointerType !== "mouse" || !(card instanceof HTMLElement)) return;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--x", String((clientX - bounds.left) / bounds.width));
  card.style.setProperty("--y", String((clientY - bounds.top) / bounds.height));
}

function Expertise() {
  const [showTools, setShowTools] = useState(false);

  return (
    <section id="expertise" className={styles.expertise} aria-labelledby="expertise-title">
      <div className="wrap">
        <div className={styles.heading}>
          <div>
            <p className="eyebrow">Expertise</p>
            <h2 id="expertise-title" className="section-title">
              Technical toolkit<span>.</span>
            </h2>
          </div>
          <div role="group" aria-label="Expertise view" className={styles.switcher}>
            <button type="button" aria-pressed={!showTools} onClick={() => setShowTools(false)}>Overview</button>
            <button type="button" aria-pressed={showTools} onClick={() => setShowTools(true)}>Technologies</button>
          </div>
        </div>
        <div className={styles.grid}>
          {disciplines.map(({ name, icon: Icon, overview, tools }) => (
            <article key={name} className={styles.skill} onPointerMove={lightCard}>
              <Icon size={27} strokeWidth={1.6} aria-hidden />
              <h3>{name}</h3>
              <div className={styles.explanation}>
                <p aria-hidden={showTools}>{overview}</p>
                <p aria-hidden={!showTools}>{tools}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className={styles.experience} aria-labelledby="experience-title">
      <div className={`wrap ${styles.career}`}>
        <div>
          <p className="eyebrow">Experience</p>
          <h2 id="experience-title" className="section-title">
            Building stability.<br />Delivering reliability<span>.</span>
          </h2>
        </div>
        <ol className={styles.timeline}>
          {roles.map((role) => (
            <li key={role.company}>
              <div className={styles.employer}>
                <h3>{role.company}</h3>
                <span>{role.tenure}</span>
              </div>
              <h4>{role.title}</h4>
              <p>{role.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Conceptual illustrations. Each diagram uses its own paint server for the metallic surfaces.
function Diagram({ kind }: { kind: Project["id"] }) {
  const metal = `url(#metal-${kind})`;
  return (
    <div className={styles.art} aria-hidden>
      <svg viewBox="0 0 400 236" fill="none" strokeWidth="1.4" strokeLinejoin="round">
        <defs>
          <linearGradient id={`metal-${kind}`} x2="0.7" y2="1">
            <stop stopColor="#424953" />
            <stop offset=".52" stopColor="#22262c" />
            <stop offset="1" stopColor="#101115" />
          </linearGradient>
        </defs>
        {kind === "hrms" && (
          <>
            <path d="M20 118 200 28 380 118 200 208Z" stroke="#606166" strokeDasharray="3 6" />
            <path d="M84 60 316 176 M84 176 316 60" className={styles.conduit} />
            <path d="M84 60 316 176 M84 176 316 60" className={styles.signal} />
            {[Users, Wallet, CalendarDays, Clock3, MessageSquareMore].map((Icon, index) => {
              const center = index === 4;
              const x = center ? 200 : index % 2 ? 316 : 84;
              const y = center ? 115 : index < 2 ? 57 : 173;
              const size = center ? 48 : 30;
              return (
                <g key={index} transform={`translate(${x} ${y}) scale(${center ? 1 : 0.6})`}>
                  {['#35383e', '#ff6b00', '#61676e'].map((edge, layer) => (
                    <rect key={edge} x="-40" y="-40" width="80" height="80" rx="8"
                      transform={`translate(0 ${14 - 7 * layer}) matrix(1 .5 -1 .5 0 0)`}
                      fill={layer === 2 ? metal : "#101114"} stroke={edge} />
                  ))}
                  <Icon x={-size / 2} y={-size / 2 - 4} size={size} strokeWidth={1.55}
                    color={center ? "#ff8732" : "#fff"} />
                </g>
              );
            })}
          </>
        )}
        {kind === "crm" && (
          <>
            <path d="M45 154 171 217 359 123 233 60Z" stroke="#53565b" strokeDasharray="3 6" />
            <path d="M135 151 190 178 269 138 M135 137 190 164 269 124" className={styles.conduit} />
            <path d="M135 151 190 178 269 138 M135 137 190 164 269 124" className={styles.signal} />
            <g transform="translate(62 47) skewY(24)">
              <rect x="7" y="-5" width="113" height="96" rx="8" fill="#262a30" stroke="#737980" />
              <rect width="113" height="96" rx="8" fill={metal} stroke="#939aa3" />
              <path d="M0 21H113" stroke="#656a72" />
              <path d="M13 11h20" stroke="#ff8732" strokeWidth="4" strokeDasharray="4 4" />
              <path d="M43 45 29 58 43 71 M72 45 86 58 72 71 M63 39 52 76" stroke="#ff8732" strokeWidth="3" />
            </g>
            {[138, 108, 78].map(y => (
              <g key={y} transform={`translate(287 ${y})`}>
                <path d="M-48 0V23a48 19 0 0 0 96 0V0Z" fill={metal} stroke="#838892" />
                <ellipse rx="48" ry="19" fill={metal} stroke="#929ba4" />
                <path d="M-46 17a46 17 0 0 0 92 0" className={styles.conduit} />
              </g>
            ))}
          </>
        )}
        {kind === "dirbs" && (
          <g transform="translate(200 118) rotate(-16)">
            <ellipse rx="165" ry="55" stroke="#737980" strokeDasharray="3 6" />
            <circle r="88" fill={metal} stroke="#959ea7" />
            <g stroke="#696e75" strokeWidth=".85">
              {[32, 60, 80].map(r => <ellipse key={r} rx={r} ry="88" />)}
              <path d="M0 -88V88 M-88 0H88 M-82 32H82 M-82 -32H82 M-61 63H61 M-61 -63H61" />
            </g>
            <path d="M-80 0 -23 -63 56 -32 30 32 -55 32 -23 -63 30 32 80 0 M-55 32 -80 0" stroke="#ff913f" />
            <path d="M-134 -11a134 42 0 1 0 268 0" className={styles.conduit} />
            <path d="M-134 -11a134 42 0 1 0 268 0" className={styles.signal} />
            {[[-80, 0], [-23, -63], [56, -32], [30, 32], [-55, 32], [80, 0]].map(([x,y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle r="10" fill="#ff6b00" opacity=".3" />
                <circle r="4" fill="#fff" stroke="#ff6b00" strokeWidth="2.5" />
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = `case-${project.id}`;

  return (
    <article className={styles.project}>
      <Diagram kind={project.id} />
      <div className={styles.caption}>
        <p className={styles.category}>{project.category}</p>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>
        <button
          type="button" className={styles.open} aria-haspopup="dialog"
          aria-label={`View case study for ${project.name}`}
          onClick={() => dialog.current?.showModal()}
        >
          View case study <ArrowUpRight size={18} aria-hidden />
        </button>
      </div>
      <dialog
        className={styles.dialog} aria-labelledby={titleId} ref={dialog}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <div className={styles.bar}>
            <p className="eyebrow">Case study</p>
            <button type="button" aria-label="Close case study" onClick={() => dialog.current?.close()}>
              <X aria-hidden size={20} />
            </button>
          </div>
          <h2 id={titleId}>{project.name}</h2>
          <p className={styles.category}>{project.category}</p>
          {project.details.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <ul aria-label="Technologies">
            {project.tools.map(tool => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
      </dialog>
    </article>
  );
}

export default function Work() {
  return (
    <>
      <Expertise />
      <Experience />
      <section id="projects" className={styles.projects} aria-labelledby="projects-title">
        <div className="wrap">
          <p className="eyebrow">Projects</p>
          <h2 id="projects-title" className="section-title">Selected work<span>.</span></h2>
          <div className={styles.gallery}>
            {projects.map(project => <ProjectCard project={project} key={project.id} />)}
          </div>
        </div>
      </section>
    </>
  );
}
