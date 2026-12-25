"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";

export const sceneArtwork = [
  ["/agentgate/agent-core.webp", "/agentgate/agent-core-mobile.webp"],
  ["/wallpapers/02-commitment.jpg", "/wallpapers/02-commitment-mobile.jpg"],
  ["/wallpapers/03-escrow.jpg", "/wallpapers/03-escrow-mobile.jpg"],
  ["/wallpapers/04-proof.jpg", "/wallpapers/04-proof-mobile.jpg"],
  ["/wallpapers/05-settlement.jpg", "/wallpapers/05-settlement-mobile.jpg"],
];

// Retain previously visited scenes, but never fetch all of the artwork up front.
export function CinematicArtwork({
  scene,
  priority = true,
}: {
  scene: number;
  priority?: boolean;
}) {
  const stack = useRef<HTMLDivElement>(null);
  const visible = useRef(scene);
  const [visited, setVisited] = useState([scene]);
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
        clipPath: "inset(0)",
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
        scale: 1.1,
        xPercent: 3,
        clipPath: "inset(0 0 0 100%)",
      });
      transition = gsap.timeline({ onComplete: settle });
      transition
        .to(target, {
          opacity: 1,
          clipPath: "inset(0 0 0 0%)",
          scale: 1,
          xPercent: 0,
          duration: 1.25,
          ease: "power3.inOut",
        })
        .to(previous, { scale: 1.04, duration: 1.25, ease: "power2.inOut" }, 0);
    };
    // An interrupted reveal returns to the last fully visible picture, never black.
    if (previous) {
      gsap.set(layers, { opacity: 0, zIndex: 0, clipPath: "inset(0)" });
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
        {sceneArtwork.map(([desktop, mobile], index) =>
          visited.includes(index) || scene === index ? (
            <picture
              className="cinema-layer"
              data-scene={index}
              data-initial={index === visible.current ? "true" : undefined}
              key={desktop}
            >
              <source media="(max-width: 720px)" srcSet={mobile} />
              <img
                src={desktop}
                alt=""
                decoding="async"
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority && index === 0 ? "high" : "auto"}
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
          { yPercent: 105, opacity: 0.15 },
          { yPercent: 0, opacity: 1, stagger: 0.15, duration: 1.1 },
        )
        .fromTo(
          ".wallpaper-kicker, .wallpaper-description, .hero-trustline",
          { y: 18, opacity: 0.4 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.12 },
          0.15,
        );
      for (const heading of document.querySelectorAll<HTMLElement>(
        ".proof-headline h2, .protocol-showcase h2, .statement-lead h2, .network-section .section-intro h2, .ai-top h2",
      )) {
        gsap.fromTo(
          heading,
          { y: 32, opacity: 0.45, clipPath: "inset(0 0 35% 0)" },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0)",
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 89%", once: true },
          },
        );
      }
      const circuit = document.querySelector(
        ".protocol-showcase .agent-circuit",
      );
      if (circuit) {
        gsap.fromTo(
          circuit,
          { y: 30, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: circuit,
              start: "top 95%",
              end: "top 45%",
              scrub: 0.6,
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
            yPercent: 15,
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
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
            duration: 0.65,
            ease: "power3.out",
          });
          const moveY = gsap.quickTo(art, "y", {
            duration: 0.65,
            ease: "power3.out",
          });
          const move = (event: PointerEvent) => {
            const bounds = hero.getBoundingClientRect();
            moveX((event.clientX - bounds.left - bounds.width / 2) * 0.04);
            moveY((event.clientY - bounds.top - bounds.height / 2) * 0.05);
          };
          const reset = () => {
            moveX(0);
            moveY(0);
          };
          hero.addEventListener("pointermove", move);
          hero.addEventListener("pointerleave", reset);
          cleanups.push(() => {
            hero.removeEventListener("pointermove", move);
            hero.removeEventListener("pointerleave", reset);
          });
        }
        for (const link of document.querySelectorAll<HTMLElement>(
          ".wallpaper-actions a, .command-tile",
        )) {
          const icon = link.querySelector("svg:last-child");
          if (!icon) continue;
          const x = gsap.quickTo(icon, "x", {
            duration: 0.35,
            ease: "power3.out",
          });
          const y = gsap.quickTo(icon, "y", {
            duration: 0.35,
            ease: "power3.out",
          });
          const move = (event: PointerEvent) => {
            const rect = link.getBoundingClientRect();
            x(
              gsap.utils.clamp(
                -9,
                9,
                (event.clientX - rect.left - rect.width / 2) * 0.09,
              ),
            );
            y(
              gsap.utils.clamp(
                -5,
                5,
                (event.clientY - rect.top - rect.height / 2) * 0.16,
              ),
            );
          };
          const reset = () => {
            x(0);
            y(0);
          };
          link.addEventListener("pointermove", move);
          link.addEventListener("pointerleave", reset);
          cleanups.push(() => {
            link.removeEventListener("pointermove", move);
            link.removeEventListener("pointerleave", reset);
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
        { y: 14, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power3.out" },
      );
    });
    return () => media.revert();
  }, [scene]);

  return null;
}
