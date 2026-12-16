import { ArrowDown, ArrowUpRight, BriefcaseBusiness, MapPin } from "lucide-react";
import { profile } from "@/data/profile";
import Infrastructure from "./three/Infrastructure";
import SocialLinks from "./SocialLinks";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} id="home" aria-labelledby="hero-heading">
      <div className={`wrap ${styles.content}`}>
        <div className={styles.copy}>
          <p className={`eyebrow ${styles.specialty}`}>DevOps Engineer <span>/</span> Linux System Administrator</p>
          <h1 id="hero-heading">
            <span><span>Engineering</span></span>{" "}
            <span><span>Reliable</span></span>{" "}
            <span><span>Infrastructure.</span></span>
          </h1>
          <p className={styles.description}>
            I’m <strong>{profile.name}</strong>, a DevOps Engineer and Linux System Administrator with 5+ years of experience managing production infrastructure and automating deployments.
          </p>
          <div className={styles.actions}>
            <a href="#projects">Explore My Work <ArrowUpRight size={19} strokeWidth={2.2} aria-hidden /></a>
            <a href="#experience"><BriefcaseBusiness size={17} aria-hidden /> View Experience</a>
          </div>
        </div>
        <Infrastructure />
        <div className={styles.bottom}>
          <span><MapPin size={16} strokeWidth={1.7} aria-hidden />{profile.location}</span>
          <SocialLinks />
          <a href="#about">Scroll to explore <ArrowDown size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
