import Image from "next/image";
import photo from "@/public/me.jpg";
import { certificates, jobs, packingTape, RESUME_HREF, tools } from "./content";
import { ExternalLink } from "./external-link";
import { Reveal } from "./reveal";
import { Sticker } from "./sticker";
import { stickers } from "./stickers";
import styles from "./unboxing.module.css";

const TOOL_TILTS = [-7, 5, -3, 8, -5, 4];
/** Enough repeats for the strip to stay full on wide screens; the animation shifts it by half. */
const TAPE_REPEATS = [0, 1, 2, 3];

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <a href="#top">Võ Lê Quang Vinh</a>
      <a href={RESUME_HREF} target="_blank" rel="noreferrer">
        CV
      </a>
      <a href="#contact">Contact</a>
    </header>
  );
}

export function PackingTape() {
  return (
    <div className={styles.tape} aria-hidden>
      <div>
        {TAPE_REPEATS.flatMap((repeat) =>
          packingTape.map((item) => (
            <span key={`${repeat}-${item.text}`}>
              {item.text}
              <Image src={stickers[item.sticker]} alt="" sizes="60px" />
            </span>
          )),
        )}
      </div>
    </div>
  );
}

export function About() {
  return (
    <section id="about" className={styles.about}>
      <div className={`${styles.wrap} ${styles.aboutGrid}`}>
        <Reveal className={`${styles.paper} ${styles.polaroid}`} tilt={-9}>
          <span className={styles.strip} style={{ left: "34%", rotate: "3deg" }} />
          <Image
            src={photo}
            alt="Vinh in a palm-leaf shirt, by the sea"
            sizes="(max-width: 860px) 150vw, 70vw"
          />
          <p>Vinh, also known as Tom</p>
          <Sticker
            name="cursor"
            style={{ width: 104, right: -38, bottom: 88, rotate: "12deg" }}
          />
        </Reveal>
        <div className={styles.aboutText}>
          <h2>Who packed this</h2>
          <p>
            I’m Võ Lê Quang Vinh, a software engineer from HCMUT (Bach Khoa). I work in the
            JavaScript and TypeScript world and like the part where system architecture meets the
            interface people touch.
          </p>
          <p>
            I’m looking for a frontend role in a product team, somewhere full-stack depth helps
            make better UX decisions.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section id="skills" className={styles.tools}>
      <div className={styles.wrap}>
        <h2>Stickers included</h2>
        <p className={styles.lead}>The tools I use. They peel off, so stick them anywhere.</p>
        <ul className={styles.sheet}>
          {tools.map((tool, index) => (
            <li key={tool.name}>
              <span>
                <Sticker
                  name={tool.sticker}
                  style={{ rotate: `${TOOL_TILTS[index % TOOL_TILTS.length]}deg` }}
                />
              </span>
              {tool.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TrackingHistory() {
  return (
    <section id="experience" className={styles.tracking}>
      <div className={styles.wrap}>
        <h2>Tracking history</h2>
        <Reveal className={`${styles.paper} ${styles.timeline}`} tilt={1}>
          <span className={styles.strip} style={{ left: "44%", rotate: "-2deg" }} />
          <ol>
            {jobs.map((job) => (
              <li key={job.company}>
                <span className={styles.dates}>{job.dates}</span>
                <span className={styles.stop}>
                  <Image src={stickers[job.sticker]} alt="" sizes="110px" />
                </span>
                <div>
                  <h3>{job.company}</h3>
                  <p>
                    <b>{job.position}</b> {job.summary}
                  </p>
                </div>
              </li>
            ))}
            <li>
              <span className={styles.dates}>2022 to 2026</span>
              <span className={styles.stop}>
                <Image src={stickers.hcmut} alt="" sizes="110px" />
              </span>
              <div>
                <h3>HCMUT (Bach Khoa)</h3>
                <p>
                  <b>Bachelor of Computer Science,</b> GPA 3.3 / 4.0. Also a{" "}
                  <ExternalLink href={certificates.react}>
                    Certified Junior React Developer
                  </ExternalLink>
                  ,{" "}
                  <ExternalLink href={certificates.scrum}>
                    Software Development with Scrum
                  </ExternalLink>
                  , and TOEIC 880.
                </p>
              </div>
            </li>
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
