import Image from "next/image";
import { CopyEmail } from "@/components/CopyEmail";
import { Dial } from "@/components/Dial";
import { dayJob, history, languages, site, skills } from "@/lib/content";

export default function Home() {
  return (
    <>
      <header className="hero" id="top">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>
              Nganaremba
              <br />
              Sharma
            </h1>
            <p className="statement">
              Full stack developer in Imphal, India. For three years I’ve built web, mobile and
              desktop software, and looked after the servers it runs on.
            </p>
            <p className="actions">
              <a className="button solid" href={`mailto:${site.email}`}>
                Email me
              </a>
              <a className="button" href={site.github}>
                GitHub
              </a>
              <a className="button" href={site.linkedin}>
                LinkedIn
              </a>
            </p>
          </div>
          <div className="hero-phones">
            <Image
              src="/radio-home.webp"
              width={416}
              height={886}
              preload
              alt="Manipur Radio home screen with Live, News, Anytime Radio, Recording, Settings and Calendar"
            />
            <Image
              src="/radio-live.webp"
              width={416}
              height={886}
              preload
              alt="Manipur Radio live screen listing today’s programmes"
            />
          </div>
        </div>
      </header>

      <Dial />

      <main>
        <section id="radio" className="radio">
          <div className="wrap radio-grid">
            <div className="copy">
              <h2>Manipur Radio</h2>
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
              <p className="tools">Flutter, Dart, WebRTC, REST API</p>
              <a className="link" href={site.playStore}>
                Manipur Radio on Google Play
              </a>
            </div>
            <div className="phones">
              <Image
                src="/radio-anytime.webp"
                width={416}
                height={886}
                alt="Manipur Radio catch-up screen with a time slider, playback controls and a record button"
              />
              <Image
                src="/radio-news.webp"
                width={416}
                height={886}
                alt="Manipur Radio news screen with a time slider and playback controls"
              />
            </div>
          </div>
          <div className="wrap">
            <h3>Programmes in seven languages</h3>
            <ul className="languages">
              {languages.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="eyongkart" className="shop">
          <div className="wrap shop-grid">
            <div className="shop-pictures">
              <Image
                className="bag"
                src="/eyongkart-bag.webp"
                width={800}
                height={506}
                alt="A woven kouna reed bag featured on the Eyongkart home page"
              />
              <Image
                src="/eyongkart-mats.webp"
                width={293}
                height={405}
                alt="Eyongkart product card for round kouna table mats"
              />
              <Image
                src="/eyongkart-nachom.webp"
                width={293}
                height={378}
                alt="Eyongkart product card for a nachom flower"
              />
            </div>
            <div className="copy">
              <h2>Eyongkart</h2>
              <p className="lead">
                An online shop for handloom and handicrafts from Manipur: kouna reed bags, bamboo
                ware, phanek.
              </p>
              <p>
                It covers the whole path of an order, from catalogue and cart through payment to
                order management, plus the hosting underneath.
              </p>
              <p className="tools">React, Node.js, MongoDB, Stripe, Razorpay, Nginx, Docker</p>
              <a className="link" href={site.eyongkart}>
                Visit eyongkart.com
              </a>
            </div>
          </div>
        </section>

        <section id="day-job" className="job">
          <div className="wrap">
            <div className="job-head">
              <h2>At Kawasaki Solar Warehousing</h2>
              <p className="lead">
                My day job since January 2024. Most of it is internal software, so there are no
                screenshots, but this is the work.
              </p>
            </div>
            <ul className="job-list">
              {dayJob.map((j) => (
                <li key={j.title}>
                  <h3>{j.title}</h3>
                  <p>{j.body}</p>
                  <p className="tools">{j.tools}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="background" className="background">
          <div className="wrap background-grid">
            <div>
              <h2>Background</h2>
              <ol className="history">
                {history.map((h) => (
                  <li key={h.what}>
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
              <h2>Tools I use</h2>
              <dl className="skills">
                {skills.map((s) => (
                  <div key={s.area}>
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
          <h2>I’m open to full stack roles and freelance work.</h2>
          <a className="address" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <p className="actions">
            <CopyEmail email={site.email} />
            <a className="button" href={site.linkedin}>
              LinkedIn
            </a>
            <a className="button" href={site.github}>
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
