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

// Retain previously visited scenes, but never fetch all of the artwork up front.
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
      // Keep the current picture on screen until the responsive incoming image is decoded.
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
    // An interrupted reveal returns to the last fully visible picture, never black.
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

// GSAP only owns decorative transforms. Form controls, scroll position, and
// transaction state remain native and are never intercepted by this engine.
export default function CinematicMotion({ scene }: { scene: number }) {
  const scrollFill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const fill = scrollFill.current;
    if (!fill) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.scrollingElement ?? document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      const progress =
        range > 0 ? Math.max(0, Math.min(1, root.scrollTop / range)) : 0;
      fill.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(document.body);
    update();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const hero = document.querySelector<HTMLElement>(".cinematic-hero");
      if (!hero) return;
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .fromTo(
          ".cinema-title-word",
          { yPercent: 24, opacity: 0.6 },
          { yPercent: 0, opacity: 1, stagger: 0.085, duration: 0.62 },
        )
        .fromTo(
          ".wallpaper-kicker, .wallpaper-description, .hero-trustline",
          { y: 10, opacity: 0.7 },
          { y: 0, opacity: 1, duration: 0.48, stagger: 0.075 },
          0.1,
        );
      for (const heading of document.querySelectorAll<HTMLElement>(
        ".proof-headline h2, .protocol-showcase h2, .statement-lead h2, .network-section .section-intro h2, .ai-top h2",
      )) {
        gsap.fromTo(
          heading,
          { y: 14, opacity: 0.72 },
          {
            y: 0,
            opacity: 1,
            duration: 0.52,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 89%", once: true },
          },
        );
      }
      // Only decorative headings and icons reveal. Interactive controls and
      // financial values remain fully visible and immediately usable.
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

  return (
    <div className="site-scroll-progress" aria-hidden="true">
      <span ref={scrollFill} />
    </div>
  );
}
