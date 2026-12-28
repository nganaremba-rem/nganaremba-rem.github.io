import Image from "next/image";
import { ArrowLink, FillButton, IconButton } from "@/components/Button";
import { CopyEmail } from "@/components/CopyEmail";
import { Heading } from "@/components/Heading";
import { Letters } from "@/components/Letters";
import { ScrollEffects } from "@/components/ScrollEffects";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Typewriter } from "@/components/Typewriter";
import { dayJob, history, languages, roles, sections, site, skills } from "@/lib/content";

const screens = [
  { src: "/radio-live.webp", alt: "Manipur Radio live screen listing today’s programmes" },
  {
    src: "/radio-home.webp",
    alt: "Manipur Radio home screen with Live, News, Anytime Radio, Recording, Settings and Calendar",
  },
  {
    src: "/radio-anytime.webp",
    alt: "Manipur Radio catch-up screen with a time slider, playback controls and a record button",
  },
];

const products = [
  { src: "/shop-bag-flowers.webp", w: 345, h: 475, alt: "Woven kouna reed bag embroidered with purple and white flowers" },
  { src: "/shop-lantern.webp", w: 320, h: 496, alt: "Round bamboo hanging lantern" },
  { src: "/shop-bag-round.webp", w: 363, h: 327, alt: "Half-moon kouna reed bag with white embroidered flowers" },
  { src: "/shop-stool.webp", w: 262, h: 320, alt: "Woven cane stool with a blue seat" },
  { src: "/shop-bag-embroidered.webp", w: 346, h: 481, alt: "Kouna reed handbag with red, white and orange flowers" },
];

export default function Home() {
  return (
    <>
      <ScrollEffects />

      <header className="bar">
        <div className="wrap">
          <a className="brand" href="#top">
            Rem <span>Sharma</span>
          </a>
          <nav aria-label="Sections">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.label}
              </a>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <section className="hero" id="top">
          <Letters />
          <div className="wrap">
            <div className="hero-text">
              <h1>
                Nganaremba
                <br />
                Sharma
              </h1>
              <Typewriter phrases={roles} />
              <p className="lead">
                I’m a developer in Imphal, India. For three years I’ve built web, mobile and desktop
                software, and looked after the servers it runs on.
              </p>
              <div className="actions">
                <FillButton href={`mailto:${site.email}`}>Email me</FillButton>
                <IconButton icon="github" label="GitHub" href={site.github} />
                <IconButton icon="linkedin" label="LinkedIn" href={site.linkedin} />
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="radio">
          <div className="wrap radio-grid">
            <div className="copy">
              <Heading>Manipur Radio</Heading>
              <p className="lead">
                An Android app that plays All India Radio Imphal, live or later. If you missed the
                morning news, you can go back and hear it.
              </p>
              <dl className="figures">
                <div>
                  <dt>Installs</dt>
                  <dd>50,000+</dd>
                </div>
                <div>
                  <dt>Play Store rating</dt>
                  <dd>4.1</dd>
                </div>
              </dl>
              <p>I first built it in React Native, then rebuilt it in Flutter.</p>
              <p className="tools">Flutter, Dart, React Native, WebRTC, REST API</p>
              <ArrowLink href={site.playStore}>See it on Google Play</ArrowLink>
            </div>
            <div className="phones" data-scroll>
              {screens.map((s) => (
                <Image key={s.src} src={s.src} width={416} height={886} alt={s.alt} />
              ))}
            </div>
          </div>
          <div className="wrap languages">
            <p className="tools">Programmes in seven languages</p>
            <ul data-reveal>
              {languages.map((l, i) => (
                <li key={l} style={{ transitionDelay: `${i * 70}ms` }}>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="shop" id="eyongkart">
          <div className="wrap shop-stage" data-scroll>
            {products.map((p) => (
              <Image key={p.src} src={p.src} width={p.w} height={p.h} alt={p.alt} />
            ))}
            <div className="copy">
              <Heading>Eyongkart</Heading>
              <p className="lead">
                An online shop for handloom and handicrafts from Manipur: kouna reed bags, bamboo
                ware, phanek.
              </p>
              <p>
                It covers the whole path of an order, from catalogue and cart through payment to
                order management, plus the hosting underneath.
              </p>
              <p className="tools">React, Node.js, MongoDB, Stripe, Razorpay, Nginx, Docker</p>
              <ArrowLink href={site.eyongkart}>Visit eyongkart.com</ArrowLink>
            </div>
          </div>
        </section>

        <section id="experience" className="job">
          <div className="wrap job-grid">
            <div className="job-head">
              <Heading>At Kawasaki Solar Warehousing</Heading>
              <p className="lead">
                My day job since January 2024. Most of it is internal software, so there are no
                screenshots, but this is the work.
              </p>
            </div>
            <ul className="job-list">
              {dayJob.map((j) => (
                <li key={j.title} data-scroll>
                  <h3>{j.title}</h3>
                  <p>{j.body}</p>
                  <p className="tools">{j.tools}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="background">
          <div className="wrap background-grid">
            <div>
              <Heading>Background</Heading>
              <ol className="history">
                {history.map((h) => (
                  <li key={h.what} data-reveal>
                    <span className="when">{h.when}</span>
                    <div>
                      <strong>{h.what}</strong>
                      <span>{h.where}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <Heading>Tools I use</Heading>
              <dl className="skills">
                {skills.map((s) => (
                  <div key={s.area} data-reveal>
                    <dt>{s.area}</dt>
                    <dd>{s.list}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="contact">
        <div className="wrap">
          <Heading>I’m open to full stack roles and freelance work.</Heading>
          <div className="address">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <CopyEmail email={site.email} />
          </div>
          <div className="actions">
            <FillButton href={`mailto:${site.email}`}>Email me</FillButton>
            <IconButton icon="github" label="GitHub" href={site.github} />
            <IconButton icon="linkedin" label="LinkedIn" href={site.linkedin} />
          </div>
        </div>
      </footer>
    </>
  );
}
