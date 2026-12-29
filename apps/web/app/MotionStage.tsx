"use client";

import { useEffect, useRef } from "react";
import { mountEscrowMotion } from "./escrow-motion.mjs";

export default function MotionStage() {
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mount.current) return;
    return mountEscrowMotion(mount.current);
  }, []);

  return <div className="m2-mount" ref={mount} />;
}
