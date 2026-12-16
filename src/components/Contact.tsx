"use client";

import { Check, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { profile } from "@/data/profile";
import SocialLinks from "./SocialLinks";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function Contact() {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("Email copied");
    } catch {
      setMessage("Select the address to copy it manually.");
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className={styles.contact}>
      <div className="wrap">
        <div className={styles.layout}>
          <div className={styles.intro}>
            <p className="eyebrow">Contact</p>
            <h2 id="contact-title" className="section-title">Let’s build something <span>reliable.</span></h2>
            <address className={styles.details}>
              <div className={styles.identity}>
                <strong>{profile.name}</strong>
                <SocialLinks />
              </div>
              <div className={styles.actions}>
                <a href={`mailto:${profile.email}`}><Mail size={20} aria-hidden />{profile.email}</a>
                <button type="button" aria-label="Copy email address" onClick={copy}>
                  {message === "Email copied" ? <Check size={17} /> : <Copy size={17} />}
                </button>
              </div>
              <div className={styles.actions}>
                <a href={`tel:${profile.phone.replaceAll(" ", "")}`}><Phone size={20} aria-hidden />{profile.phone}</a>
              </div>
              <p className={styles.location}><MapPin size={20} aria-hidden />{profile.location}</p>
            </address>
            <p className={styles.copyStatus} role="status">{message}</p>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
