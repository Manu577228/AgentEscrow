/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";

const artwork = [
  ["/agentgate/agent-core.webp", "/agentgate/agent-core-mobile.webp"],
  ["/wallpapers/02-commitment.jpg", "/wallpapers/02-commitment-mobile.jpg"],
  ["/wallpapers/03-escrow.jpg", "/wallpapers/03-escrow-mobile.jpg"],
  ["/wallpapers/04-proof.jpg", "/wallpapers/04-proof-mobile.jpg"],
  ["/wallpapers/05-settlement.jpg", "/wallpapers/05-settlement-mobile.jpg"],
];

export function CinematicArtwork({ scene }: { scene: number }) {
  const stack = useRef<HTMLDivElement>(null);
  const visible = useRef(0);
  const [visited, setVisited] = useState([0]);
  useLayoutEffect(() => {
    if (!visited.includes(scene)) setVisited((old) => [...old, scene]);
  }, [scene, visited]);

  useLayoutEffect(() => {
    const root = stack.current;
    if (!root) return;
    const layers = Array.from(
      root.querySelectorAll<HTMLElement>(".cinema-layer"),
    );
    const target = layers.find(
      (layer) => Number(layer.dataset.scene) === scene,
    );
    if (!target) return;
    const previous = layers.find(
      (layer) => Number(layer.dataset.scene) === visible.current,
    );
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let transition: gsap.core.Timeline | undefined;
    const settle = () => {
      gsap.set(layers, {
        opacity: 0,
        zIndex: 0,
        scale: 1,
        xPercent: 0,
      });
      gsap.set(target, { opacity: 1, zIndex: 1 });
      visible.current = scene;
    };
    const begin = async () => {
      const image = target.querySelector("img");
      try {
        await image?.decode();
      } catch {
        if (!image?.naturalWidth) return;
      }
      if (cancelled) return;
      if (preference.matches || !previous || target === previous) {
        settle();
        return;
      }
      gsap.set(
        layers.filter((layer) => layer !== previous && layer !== target),
        {
          opacity: 0,
          zIndex: 0,
        },
      );
      gsap.set(previous, { opacity: 1, zIndex: 1, scale: 1, xPercent: 0 });
      gsap.set(target, {
        opacity: 0,
        zIndex: 2,
        scale: 1.035,
        xPercent: 1.2,
      });
      transition = gsap.timeline({ onComplete: settle });
      transition
        .to(target, {
          opacity: 1,
          scale: 1,
          xPercent: 0,
          duration: 0.78,
          ease: "power2.inOut",
        })
        .to(
          previous,
          { scale: 1.015, duration: 0.78, ease: "power2.inOut" },
          0,
        );
    };
    if (previous) {
      gsap.set(layers, { opacity: 0, zIndex: 0, scale: 1, xPercent: 0 });
      gsap.set(previous, { opacity: 1, zIndex: 1, scale: 1, xPercent: 0 });
    }
    void begin();
    const reduce = () => {
      if (!preference.matches) return;
      transition?.kill();
      if (target.querySelector("img")?.naturalWidth) settle();
    };
    preference.addEventListener("change", reduce);
    return () => {
      cancelled = true;
      transition?.kill();
      preference.removeEventListener("change", reduce);
    };
  }, [scene]);

  return (
    <div className="cinema-parallax">
      <div ref={stack} className="cinema-stack">
        {artwork.map(([desktop, mobile], index) =>
          visited.includes(index) || scene === index ? (
            <picture className="cinema-layer" data-scene={index} key={desktop}>
              <source media="(max-width: 720px)" srcSet={mobile} />
              <img
                src={desktop}
                alt=""
                decoding="async"
                fetchPriority={index === 0 ? "high" : "auto"}
              />
            </picture>
          ) : null,
        )}
      </div>
    </div>
  );
}

export default function CinematicMotion({ scene }: { scene: number }) {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const hero = document.querySelector<HTMLElement>(".cinematic-hero");
      if (!hero) return;
      const viewportReveal = (trigger: Element): ScrollTrigger.Vars => ({
        trigger,
        start: "top bottom",
        end: "bottom top",
        toggleActions: "restart reset restart reset",
      });
      const title = hero.querySelector("h1");
      if (title) {
        gsap.fromTo(
          title.querySelectorAll(".cinema-title-word"),
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.13,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: viewportReveal(title),
          },
        );
      }

      const copySelectors = [
        ".wallpaper-body > .wallpaper-kicker",
        ".wallpaper-body > .wallpaper-description",
        ".proof-heading-block > :is(p, h2)",
        ".proof-lab-intro > :is(p, h3)",
        ".live-intro > :is(p, h3)",
        ".lifecycle-header > div > :is(p, h4)",
        ".protocol-showcase > div:first-child > :is(p, h2)",
        ".statement-lead > :is(p, h2)",
        ".network-section .section-intro > p",
        ".network-section .section-intro > div > :is(p, h2)",
        ".ai-top > div > :is(p, h2)",
      ];
      for (const copy of document.querySelectorAll<HTMLElement>(
        copySelectors.join(", "),
      )) {
        const isHeading = /^H[234]$/.test(copy.tagName);
        gsap.fromTo(
          copy,
          { y: isHeading ? 36 : 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            delay: isHeading ? 0.06 : 0.02,
            duration: isHeading ? 0.85 : 0.7,
            ease: "power3.out",
            scrollTrigger: viewportReveal(copy),
          },
        );
      }
      for (const group of document.querySelectorAll<HTMLElement>(
        ".statement-metrics, .command-deck",
      )) {
        const icons = group.querySelectorAll(
          ".metric-label svg, .command-icon",
        );
        if (!icons.length) continue;
        gsap.fromTo(
          icons,
          { y: 6, opacity: 0.75 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.065,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: group, start: "top 92%", once: true },
          },
        );
      }
      const circuit = document.querySelector(
        ".protocol-showcase .agent-circuit",
      );
      if (circuit) {
        gsap.fromTo(
          circuit,
          { y: 14, scale: 0.985 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: circuit,
              start: "top 95%",
              end: "top 60%",
              scrub: 0.4,
            },
          },
        );
      }
      const art = hero.querySelector(".cinema-stack");
      if (art) {
        gsap.fromTo(
          art,
          { yPercent: 0 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.4,
            },
          },
        );
      }
    });
    media.add(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
      () => {
        const cleanups: Array<() => void> = [];
        const hero = document.querySelector<HTMLElement>(".cinematic-hero");
        const art = hero?.querySelector<HTMLElement>(".cinema-parallax");
        if (hero && art) {
          const pass = hero.querySelector<HTMLElement>(".pass-tilt");
          const tilt = (axis: "rotationX" | "rotationY") =>
            pass
              ? gsap.quickTo(pass, axis, { duration: 0.6, ease: "power3.out" })
              : undefined;
          const pitch = tilt("rotationX");
          const yaw = tilt("rotationY");
          const moveX = gsap.quickTo(art, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          const moveY = gsap.quickTo(art, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
          let bounds: DOMRect | undefined;
          const invalidateBounds = () => {
            bounds = undefined;
          };
          const move = (event: PointerEvent) => {
            bounds ??= hero.getBoundingClientRect();
            if (hero.classList.contains("cinematic-playing")) {
              pitch?.(
                (0.5 - (event.clientY - bounds.top) / bounds.height) * 14,
              );
              yaw?.(((event.clientX - bounds.left) / bounds.width - 0.5) * 20);
            }
            moveX(
              gsap.utils.clamp(
                -12,
                12,
                (event.clientX - bounds.left - bounds.width / 2) * 0.015,
              ),
            );
            moveY(
              gsap.utils.clamp(
                -8,
                8,
                (event.clientY - bounds.top - bounds.height / 2) * 0.018,
              ),
            );
          };
          const reset = () => {
            invalidateBounds();
            pitch?.(0);
            yaw?.(0);
            moveX(0);
            moveY(0);
          };
          hero.addEventListener("pointermove", move);
          hero.addEventListener("pointerleave", reset);
          window.addEventListener("resize", invalidateBounds);
          window.addEventListener("scroll", invalidateBounds, {
            passive: true,
          });
          cleanups.push(() => {
            hero.removeEventListener("pointermove", move);
            hero.removeEventListener("pointerleave", reset);
            window.removeEventListener("resize", invalidateBounds);
            window.removeEventListener("scroll", invalidateBounds);
          });
        }
        return () => {
          for (const cleanup of cleanups) cleanup();
        };
      },
    );
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const phase = document.querySelector(
        `.hero-phase[data-scene="${scene}"]`,
      );
      if (!phase) return;
      gsap.fromTo(
        phase.children,
        { y: 8, opacity: 0.75 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.055,
          ease: "power3.out",
        },
      );
    });
    return () => media.revert();
  }, [scene]);

  return null;
}
