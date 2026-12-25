"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";
import { CinematicArtwork, sceneArtwork } from "./CinematicMotion";
import SiteIcon from "./SiteIcon";

const chapters = [
  {
    scene: 1,
    label: "Commit",
    title: "Agree on the work.",
    accent: "Before the money moves.",
    description:
      "The buyer commits the SHA-256 digest of the exact public artifact the worker must deliver.",
    detail: "SHA-256 commitment",
  },
  {
    scene: 2,
    label: "Fund",
    title: "Lock the value.",
    accent: "Not your trust.",
    description:
      "A Soroban agreement holds the buyer's Testnet XLM against the commitment, designated worker and deadline.",
    detail: "Conditional custody · Stellar Testnet",
  },
  {
    scene: 3,
    label: "Prove",
    title: "Deliver the bytes.",
    accent: "Let the contract decide.",
    description:
      "The designated worker submits the artifact. The contract recomputes its hash and checks exact equality with the stored commitment.",
    detail: "Exact-byte verification",
  },
  {
    scene: 4,
    label: "Settle",
    title: "Proof becomes payment.",
    accent: "Or recover at expiry.",
    description:
      "Matching proof authorizes settlement. If the deadline expires without settlement, an eligible buyer can request a refund.",
    detail: "Inspectable Testnet receipts",
  },
];

export default function ImmersiveStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 901px) and (prefers-reduced-motion: no-preference)",
      () => {
        const steps = Array.from(
          section.querySelectorAll<HTMLElement>(".story-chapter"),
        );
        const stage = section.querySelector(".story-depth");
        const progress = section.querySelector(".story-progress-fill");
        for (const [index, step] of steps.entries()) {
          ScrollTrigger.create({
            trigger: step,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
            onRefresh: (self) => {
              if (self.isActive) setActive(index);
            },
          });
          const headline = step.querySelector(".story-chapter-heading");
          if (headline) {
            gsap.fromTo(
              headline,
              { y: 70, opacity: 0.45 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: step,
                  start: "top 90%",
                  end: "top 35%",
                  scrub: 0.45,
                },
              },
            );
          }
        }
        if (stage && progress) {
          const journey = section.querySelector(".story-journey");
          gsap.fromTo(
            stage,
            { scale: 1.03 },
            {
              scale: 1.16,
              ease: "none",
              scrollTrigger: {
                trigger: journey,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.8,
              },
            },
          );
          gsap.fromTo(
            progress,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: journey,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.2,
              },
            },
          );
        }
      },
    );
    media.add(
      "(max-width: 900px) and (prefers-reduced-motion: no-preference)",
      () => {
        for (const step of section.querySelectorAll<HTMLElement>(
          ".story-chapter",
        )) {
          const image = step.querySelector(".story-static-image img");
          const headline = step.querySelector(".story-chapter-heading");
          if (image && headline) {
            const timeline = gsap.timeline({
              scrollTrigger: { trigger: step, start: "top 90%", once: true },
              defaults: { ease: "power3.out" },
            });
            timeline
              .fromTo(
                image,
                { scale: 1.12, yPercent: 5 },
                { scale: 1, yPercent: 0, duration: 1.05 },
              )
              .fromTo(
                headline,
                { y: 30, opacity: 0.55 },
                { y: 0, opacity: 1, duration: 0.8 },
                0.1,
              );
          }
        }
      },
    );
    return () => media.revert();
  }, []);

  return (
    <section
      ref={root}
      id="protocol-story"
      className="immersive-story"
      aria-labelledby="story-heading"
    >
      <header className="story-introduction">
        <div>
          <p className="story-eyebrow">How AgentEscrow works</p>
          <h2 id="story-heading">
            From intent <i>to settlement.</i>
          </h2>
        </div>
        <div className="story-intro-aside">
          <p>
            Four steps. One verifiable agreement. Scroll through the protocol,
            or open the workspace directly.
          </p>
          <a href="#proof-lab">
            Skip to proof studio <SiteIcon name="arrow" size={19} />
          </a>
        </div>
      </header>
      <div className="story-journey">
        <div className="story-stage" aria-hidden="true" data-active={active}>
          <div className="story-depth">
            <CinematicArtwork scene={chapters[active].scene} priority={false} />
          </div>
          <div className="story-stage-shade" />
          <div className="story-stage-index">
            <span>{String(active + 1).padStart(2, "0")} / 04</span>
            <span>{chapters[active].label}</span>
            <div className="story-progress">
              <div className="story-progress-fill" />
            </div>
          </div>
        </div>
        <div className="story-chapters">
          {chapters.map((chapter, index) => (
            <article
              key={chapter.label}
              className="story-chapter"
              data-chapter={index}
            >
              <picture className="story-static-image">
                <source
                  media="(max-width: 900px)"
                  srcSet={sceneArtwork[chapter.scene][1]}
                />
                <img
                  src={sceneArtwork[chapter.scene][0]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div className="story-chapter-copy">
                <p className="story-chapter-label">
                  <span>{String(index + 1).padStart(2, "0")}</span>{" "}
                  {chapter.label}
                </p>
                <h3 className="story-chapter-heading">
                  {chapter.title}
                  <br />
                  <i>{chapter.accent}</i>
                </h3>
                <p className="story-chapter-description">
                  {chapter.description}
                </p>
                <p className="story-chapter-detail">
                  <SiteIcon
                    name={
                      index === 0
                        ? "hash"
                        : index === 1
                          ? "lock"
                          : index === 2
                            ? "proof"
                            : "release"
                    }
                    size={20}
                  />{" "}
                  {chapter.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <footer className="story-handoff">
        <p>Now make it verifiable.</p>
        <a href="#proof-lab">
          Open the proof studio <SiteIcon name="arrow" size={26} />
        </a>
      </footer>
    </section>
  );
}
