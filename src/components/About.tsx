import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import Portrait from "./Portrait";
import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className={styles.about}>
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <p className="eyebrow">About me</p>
          <h2 className="section-title" id="about-title">
            Behind every<br /> reliable system<span>.</span>
          </h2>
        </div>
        <Portrait />
        <div className={styles.copy}>
          {profile.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <a href="#experience">View my experience <ArrowUpRight aria-hidden size={19} /></a>
        </div>
      </div>
    </section>
  );
}
