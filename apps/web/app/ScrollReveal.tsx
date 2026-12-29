"use client";

import { useEffect } from "react";

export default function ScrollReveal() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const items = document.querySelectorAll<HTMLElement>(
      ".ae-site .ae-section-heading h2, .ae-site .ae-section-heading > p, .ae-site .section-intro h2, .ae-site .section-intro > p, .ae-site .ai-top h2, .ae-site .ai-top p, .ae-site .panel-head h2, .ae-site .receipts-head h2, .ae-site .proof-heading h2, .ae-site .proof-heading p, .ae-site .ae-evidence-bar strong, .ae-site .ae-mode-card h3",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("ae-type-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -5% 0px" },
    );

    for (const item of items) {
      // Never hide content already on screen or above the viewport after a deep link.
      if (item.getBoundingClientRect().top < window.innerHeight * 0.9) continue;
      item.classList.add("ae-type-reveal");
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      for (const item of items) {
        item.classList.remove("ae-type-reveal", "ae-type-revealed");
      }
    };
  }, []);

  return null;
}
