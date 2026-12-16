"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import CurtainReveal from "@/components/common/CurtainReveal";

gsap.registerPlugin(useGSAP);

const LOADING_STEPS = ["01. Base", "02. Blooms", "03. Cravings..."];

export interface PreloaderProps {
  /** Duration in seconds for the 0% to 100% progress animation (default: 1.8) */
  duration?: number;
  /** Callback invoked once both preloader and curtain sweep finish */
  onComplete?: () => void;
}

export default function Preloader({
  duration = 1.8,
  onComplete,
}: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [isPreloaderMounted, setIsPreloaderMounted] = useState(true);
  const [isCurtainReady, setIsCurtainReady] = useState(false);

  useGSAP(
    () => {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        if (percentRef.current) percentRef.current.textContent = "100%";
        setActiveStep(2);

        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.3,
          delay: 0.25,
          ease: "power2.out",
          onComplete: () => {
            setIsPreloaderMounted(false);
            setIsCurtainReady(true);
          },
        });
        return;
      }

      const counter = { value: 0 };
      const tl = gsap.timeline();

      // Subtle entrance settle for the preloader content
      tl.fromTo(
        [contentRef.current, stepsRef.current],
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          ease: "power2.out",
        }
      )
        // Smooth 0% -> 100% count-up
        .to(counter, {
          value: 100,
          duration,
          ease: "power2.inOut",
          onUpdate: () => {
            const current = Math.round(counter.value);
            if (percentRef.current) {
              percentRef.current.textContent = `${current}%`;
            }
            if (current >= 70) {
              setActiveStep((prev) => (prev !== 2 ? 2 : prev));
            } else if (current >= 35) {
              setActiveStep((prev) => (prev !== 1 ? 1 : prev));
            }
          },
        })
        // Slight pause at 100% then softly fade out preloader content & overlay
        .to(
          [contentRef.current, stepsRef.current],
          {
            opacity: 0,
            y: -12,
            duration: 0.35,
            ease: "power2.in",
          },
          "+=0.15"
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.4,
            ease: "power2.inOut",
            onStart: () => {
              // Trigger the multi-panel curtain opening as the preloader fades away
              setIsCurtainReady(true);
            },
            onComplete: () => {
              setIsPreloaderMounted(false);
            },
          },
          "-=0.2"
        );
    },
    { scope: overlayRef, dependencies: [duration] }
  );

  return (
    <>
      <CurtainReveal
        isReady={isCurtainReady}
        delay={0}
        onComplete={onComplete}
      />

      {isPreloaderMounted && (
        <div
          ref={overlayRef}
          aria-live="polite"
          aria-label="Loading The Floral Canvas"
          className="fixed inset-0 z-[60] flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#61705F_0%,#515F50_100%)] text-[#F6F2EA] select-none"
        >
          {/* Top-right delicate botanical line art */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 260"
            className="pointer-events-none absolute top-0 right-0 h-44 w-44 opacity-45 sm:h-64 sm:w-64"
            fill="none"
          >
            <g
              stroke="#C9D2C4"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M250 -10 C220 45, 195 105, 140 165" />
              <path d="M225 25 C195 18, 175 32, 168 52 C192 52, 212 42, 225 25 Z" />
              <path d="M198 68 C166 56, 145 72, 136 94 C162 94, 185 84, 198 68 Z" />
              <path d="M172 108 C142 100, 122 115, 114 138 C140 138, 160 126, 172 108 Z" />
              <path d="M214 55 C235 68, 248 92, 242 118 C222 106, 212 82, 214 55 Z" />
              <path d="M185 96 C208 112, 218 138, 208 164 C188 150, 180 124, 185 96 Z" />
              <path d="M148 142 C136 168, 134 188, 142 204 C156 188, 158 165, 148 142 Z" />
              <path d="M168 38 C160 20, 148 10, 132 4" />
            </g>
          </svg>

          {/* Bottom-left delicate botanical line art */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 260"
            className="pointer-events-none absolute bottom-0 left-0 h-44 w-44 opacity-45 sm:h-64 sm:w-64"
            fill="none"
          >
            <g
              stroke="#C9D2C4"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 270 C38 212, 68 152, 122 92" />
              <path d="M34 234 C64 242, 84 226, 92 204 C66 204, 46 216, 34 234 Z" />
              <path d="M62 190 C94 202, 116 186, 124 162 C98 162, 74 174, 62 190 Z" />
              <path d="M88 148 C118 158, 138 142, 146 118 C120 118, 100 130, 88 148 Z" />
              <path d="M46 204 C24 190, 12 166, 18 140 C38 152, 48 176, 46 204 Z" />
              <path d="M74 162 C52 146, 42 120, 52 94 C72 108, 80 134, 74 162 Z" />
              <path d="M112 114 C124 88, 126 68, 118 52 C104 68, 102 91, 112 114 Z" />
            </g>
          </svg>

          {/* Center Brand & Progress Counter */}
          <div
            ref={contentRef}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Brand Wordmark with botanical leaf flourishes */}
            <div className="relative flex items-center justify-center gap-3 sm:gap-4">
              {/* Left flourish */}
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="h-9 w-9 opacity-65 sm:h-11 sm:w-11"
                fill="none"
              >
                <g
                  stroke="#D5DDD1"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M42 34 C26 32, 14 22, 8 8" />
                  <path d="M30 30 C24 22, 16 20, 10 24 C16 30, 24 32, 30 30 Z" />
                  <path d="M22 22 C24 14, 20 8, 14 6 C14 13, 17 19, 22 22 Z" />
                  <path d="M34 32 C30 38, 22 41, 16 38 C21 33, 28 31, 34 32 Z" />
                </g>
              </svg>

              {/* THE Floral CANVAS */}
              <div className="flex flex-col items-center leading-none">
                <span className="self-start pl-3 font-sans text-[10px] font-medium tracking-[0.32em] text-[#DCE2D8] uppercase sm:text-[11px]">
                  The
                </span>
                <span className="font-script -my-1 text-5xl font-normal tracking-wide text-[#F6F2EA] sm:text-6xl md:text-7xl">
                  Floral
                </span>
                <span className="mt-1 self-end pr-1 font-sans text-[11px] font-medium tracking-[0.38em] text-[#E6EAE2] uppercase sm:text-xs">
                  Canvas
                </span>
              </div>

              {/* Right flourish */}
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="h-9 w-9 -scale-x-100 opacity-65 sm:h-11 sm:w-11"
                fill="none"
              >
                <g
                  stroke="#D5DDD1"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M42 34 C26 32, 14 22, 8 8" />
                  <path d="M30 30 C24 22, 16 20, 10 24 C16 30, 24 32, 30 30 Z" />
                  <path d="M22 22 C24 14, 20 8, 14 6 C14 13, 17 19, 22 22 Z" />
                  <path d="M34 32 C30 38, 22 41, 16 38 C21 33, 28 31, 34 32 Z" />
                </g>
              </svg>
            </div>

            {/* Percentage & Tagline */}
            <div className="mt-8 flex flex-col items-center sm:mt-10">
              <span
                ref={percentRef}
                className="font-sans text-3xl font-light tracking-tight text-[#F6F2EA] tabular-nums sm:text-4xl"
              >
                0%
              </span>
              <p className="mt-2 font-sans text-xs tracking-[0.06em] text-[#D4DCD0] sm:text-sm">
                Curating your canvas...
              </p>
            </div>
          </div>

          {/* Bottom Step Indicators */}
          <div
            ref={stepsRef}
            className="absolute bottom-8 flex items-center gap-2.5 px-4 font-sans text-[11px] tracking-[0.08em] sm:bottom-10 sm:gap-3 sm:text-xs"
          >
            {LOADING_STEPS.map((label, idx) => (
              <span key={label} className="flex items-center gap-2.5 sm:gap-3">
                <span
                  className={
                    idx === activeStep
                      ? "font-medium text-[#F6F2EA] transition-colors duration-300"
                      : "text-[#A7B4A3] transition-colors duration-300"
                  }
                >
                  {label}
                </span>
                {idx < LOADING_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-[#8E9C8A]">
                    •
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
