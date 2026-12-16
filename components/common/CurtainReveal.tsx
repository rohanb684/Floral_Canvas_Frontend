"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface PanelShape {
  topOuter: [number, number];
  topInner: [number, number];
  innerCp1: [number, number];
  innerCp2: [number, number];
  bottomInner: [number, number];
  bottomCp1: [number, number];
  bottomCp2: [number, number];
  bottomOuter: [number, number];
  outerCp1: [number, number];
  outerCp2: [number, number];
}

const toPath = (s: PanelShape): string =>
  `M ${s.topOuter[0]} ${s.topOuter[1]} L ${s.topInner[0]} ${s.topInner[1]} C ${s.innerCp1[0]} ${s.innerCp1[1]}, ${s.innerCp2[0]} ${s.innerCp2[1]}, ${s.bottomInner[0]} ${s.bottomInner[1]} C ${s.bottomCp1[0]} ${s.bottomCp1[1]}, ${s.bottomCp2[0]} ${s.bottomCp2[1]}, ${s.bottomOuter[0]} ${s.bottomOuter[1]} C ${s.outerCp1[0]} ${s.outerCp1[1]}, ${s.outerCp2[0]} ${s.outerCp2[1]}, ${s.topOuter[0]} ${s.topOuter[1]} Z`;

// Initial closed states (with 8px center overlap to prevent subpixel seams)
const LEFT_CLOSED: PanelShape = {
  topOuter: [0, 0],
  topInner: [724, 0],
  innerCp1: [724, 300],
  innerCp2: [724, 600],
  bottomInner: [724, 900],
  bottomCp1: [480, 900],
  bottomCp2: [240, 900],
  bottomOuter: [0, 900],
  outerCp1: [0, 600],
  outerCp2: [0, 300],
};

const RIGHT_CLOSED: PanelShape = {
  topOuter: [1440, 0],
  topInner: [716, 0],
  innerCp1: [716, 300],
  innerCp2: [716, 600],
  bottomInner: [716, 900],
  bottomCp1: [960, 900],
  bottomCp2: [1200, 900],
  bottomOuter: [1440, 900],
  outerCp1: [1440, 600],
  outerCp2: [1440, 300],
};

// Mid-sweep states matching the organic multi-panel curtain curve
const LEFT_MID = {
  terra: {
    topOuter: [-20, -20],
    topInner: [630, -20],
    innerCp1: [580, 280],
    innerCp2: [460, 620],
    bottomInner: [280, 910],
    bottomCp1: [180, 910],
    bottomCp2: [80, 910],
    bottomOuter: [-20, 910],
    outerCp1: [-20, 600],
    outerCp2: [-20, 300],
  } satisfies PanelShape,
  pink: {
    topOuter: [-10, -20],
    topInner: [695, -20],
    innerCp1: [675, 250],
    innerCp2: [590, 580],
    bottomInner: [350, 885],
    bottomCp1: [230, 855],
    bottomCp2: [130, 815],
    bottomOuter: [50, 775],
    outerCp1: [20, 620],
    outerCp2: [-5, 250],
  } satisfies PanelShape,
  sage: {
    topOuter: [-20, -20],
    topInner: [635, -20],
    innerCp1: [590, 240],
    innerCp2: [410, 500],
    bottomInner: [155, 675],
    bottomCp1: [85, 705],
    bottomCp2: [30, 725],
    bottomOuter: [-20, 735],
    outerCp1: [-20, 480],
    outerCp2: [-20, 230],
  } satisfies PanelShape,
};

const RIGHT_MID = {
  terra: {
    topOuter: [1460, -20],
    topInner: [805, -20],
    innerCp1: [855, 290],
    innerCp2: [970, 630],
    bottomInner: [1170, 910],
    bottomCp1: [1270, 910],
    bottomCp2: [1365, 910],
    bottomOuter: [1460, 910],
    outerCp1: [1460, 600],
    outerCp2: [1460, 300],
  } satisfies PanelShape,
  pink: {
    topOuter: [1450, -20],
    topInner: [748, -20],
    innerCp1: [768, 255],
    innerCp2: [860, 590],
    bottomInner: [1105, 885],
    bottomCp1: [1215, 855],
    bottomCp2: [1315, 820],
    bottomOuter: [1390, 775],
    outerCp1: [1425, 615],
    outerCp2: [1445, 250],
  } satisfies PanelShape,
  sage: {
    topOuter: [1460, -20],
    topInner: [810, -20],
    innerCp1: [855, 245],
    innerCp2: [1035, 515],
    bottomInner: [1295, 680],
    bottomCp1: [1360, 710],
    bottomCp2: [1415, 728],
    bottomOuter: [1460, 738],
    outerCp1: [1460, 480],
    outerCp2: [1460, 230],
  } satisfies PanelShape,
};

// Open states (swept completely upward & outward past viewport bounds)
const LEFT_OPEN = {
  sage: {
    topOuter: [-120, -120],
    topInner: [-40, -120],
    innerCp1: [-60, -80],
    innerCp2: [-90, -50],
    bottomInner: [-110, -30],
    bottomCp1: [-115, -30],
    bottomCp2: [-118, -30],
    bottomOuter: [-120, -30],
    outerCp1: [-120, -60],
    outerCp2: [-120, -90],
  } satisfies PanelShape,
  pink: {
    topOuter: [-120, -120],
    topInner: [20, -120],
    innerCp1: [-10, -80],
    innerCp2: [-60, -45],
    bottomInner: [-95, -25],
    bottomCp1: [-105, -25],
    bottomCp2: [-115, -25],
    bottomOuter: [-120, -25],
    outerCp1: [-120, -55],
    outerCp2: [-120, -90],
  } satisfies PanelShape,
  terra: {
    topOuter: [-120, -120],
    topInner: [40, -120],
    innerCp1: [0, -80],
    innerCp2: [-55, -45],
    bottomInner: [-90, -25],
    bottomCp1: [-100, -25],
    bottomCp2: [-110, -25],
    bottomOuter: [-120, -25],
    outerCp1: [-120, -55],
    outerCp2: [-120, -90],
  } satisfies PanelShape,
};

const RIGHT_OPEN = {
  sage: {
    topOuter: [1560, -120],
    topInner: [1480, -120],
    innerCp1: [1500, -80],
    innerCp2: [1530, -50],
    bottomInner: [1550, -30],
    bottomCp1: [1555, -30],
    bottomCp2: [1558, -30],
    bottomOuter: [1560, -30],
    outerCp1: [1560, -60],
    outerCp2: [1560, -90],
  } satisfies PanelShape,
  pink: {
    topOuter: [1560, -120],
    topInner: [1420, -120],
    innerCp1: [1450, -80],
    innerCp2: [1500, -45],
    bottomInner: [1535, -25],
    bottomCp1: [1545, -25],
    bottomCp2: [1555, -25],
    bottomOuter: [1560, -25],
    outerCp1: [1560, -55],
    outerCp2: [1560, -90],
  } satisfies PanelShape,
  terra: {
    topOuter: [1560, -120],
    topInner: [1400, -120],
    innerCp1: [1440, -80],
    innerCp2: [1495, -45],
    bottomInner: [1530, -25],
    bottomCp1: [1540, -25],
    bottomCp2: [1550, -25],
    bottomOuter: [1560, -25],
    outerCp1: [1560, -55],
    outerCp2: [1560, -90],
  } satisfies PanelShape,
};

const PATHS = {
  leftClosed: toPath(LEFT_CLOSED),
  rightClosed: toPath(RIGHT_CLOSED),
  leftMid: {
    terra: toPath(LEFT_MID.terra),
    pink: toPath(LEFT_MID.pink),
    sage: toPath(LEFT_MID.sage),
  },
  rightMid: {
    terra: toPath(RIGHT_MID.terra),
    pink: toPath(RIGHT_MID.pink),
    sage: toPath(RIGHT_MID.sage),
  },
  leftOpen: {
    terra: toPath(LEFT_OPEN.terra),
    pink: toPath(LEFT_OPEN.pink),
    sage: toPath(LEFT_OPEN.sage),
  },
  rightOpen: {
    terra: toPath(RIGHT_OPEN.terra),
    pink: toPath(RIGHT_OPEN.pink),
    sage: toPath(RIGHT_OPEN.sage),
  },
};

export interface CurtainRevealProps {
  /** Controls when the curtain opening animation starts (default: true) */
  isReady?: boolean;
  /** Initial pause in seconds before curtains begin sweeping open (default: 0.15) */
  delay?: number;
  /** Callback invoked once the curtains finish sweeping off-screen */
  onComplete?: () => void;
}

export default function CurtainReveal({
  isReady = true,
  delay = 0.15,
  onComplete,
}: CurtainRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftSageRef = useRef<SVGPathElement>(null);
  const rightSageRef = useRef<SVGPathElement>(null);
  const leftPinkRef = useRef<SVGPathElement>(null);
  const rightPinkRef = useRef<SVGPathElement>(null);
  const leftTerraRef = useRef<SVGPathElement>(null);
  const rightTerraRef = useRef<SVGPathElement>(null);

  const [isVisible, setIsVisible] = useState(true);

  useGSAP(
    () => {
      if (!isReady) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 0.35,
          delay,
          ease: "power2.out",
          onComplete: () => {
            setIsVisible(false);
            onComplete?.();
          },
        });
        return;
      }

      const tl = gsap.timeline({
        delay,
        onComplete: () => {
          setIsVisible(false);
          onComplete?.();
        },
      });

      // Layer 1 (Front): Sage Green sweeps up & outward first
      tl.to(
        leftSageRef.current,
        {
          attr: { d: PATHS.leftMid.sage },
          duration: 0.38,
          ease: "power2.in",
        },
        0
      )
        .to(
          rightSageRef.current,
          {
            attr: { d: PATHS.rightMid.sage },
            duration: 0.38,
            ease: "power2.in",
          },
          0
        )
        .to(
          leftSageRef.current,
          {
            attr: { d: PATHS.leftOpen.sage },
            duration: 0.48,
            ease: "power3.out",
          },
          0.38
        )
        .to(
          rightSageRef.current,
          {
            attr: { d: PATHS.rightOpen.sage },
            duration: 0.48,
            ease: "power3.out",
          },
          0.38
        )

        // Layer 2 (Middle): Blush Pink trails slightly for organic fabric overlap
        .to(
          leftPinkRef.current,
          {
            attr: { d: PATHS.leftMid.pink },
            duration: 0.42,
            ease: "power2.in",
          },
          0.08
        )
        .to(
          rightPinkRef.current,
          {
            attr: { d: PATHS.rightMid.pink },
            duration: 0.42,
            ease: "power2.in",
          },
          0.08
        )
        .to(
          leftPinkRef.current,
          {
            attr: { d: PATHS.leftOpen.pink },
            duration: 0.54,
            ease: "power3.out",
          },
          0.5
        )
        .to(
          rightPinkRef.current,
          {
            attr: { d: PATHS.rightOpen.pink },
            duration: 0.54,
            ease: "power3.out",
          },
          0.5
        )

        // Layer 3 (Back): Terracotta completes the multi-panel depth reveal
        .to(
          leftTerraRef.current,
          {
            attr: { d: PATHS.leftMid.terra },
            duration: 0.45,
            ease: "power2.in",
          },
          0.14
        )
        .to(
          rightTerraRef.current,
          {
            attr: { d: PATHS.rightMid.terra },
            duration: 0.45,
            ease: "power2.in",
          },
          0.14
        )
        .to(
          leftTerraRef.current,
          {
            attr: { d: PATHS.leftOpen.terra },
            duration: 0.56,
            ease: "power3.out",
          },
          0.59
        )
        .to(
          rightTerraRef.current,
          {
            attr: { d: PATHS.rightOpen.terra },
            duration: 0.56,
            ease: "power3.out",
          },
          0.59
        );
    },
    { scope: containerRef, dependencies: [isReady, delay] }
  );

  if (!isVisible) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-50 h-screen w-screen overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          {/* Silk fold gradients for subtle dimensional sheen */}
          <linearGradient id="leftSageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5B695B" />
            <stop offset="55%" stopColor="#728371" />
            <stop offset="100%" stopColor="#859683" />
          </linearGradient>
          <linearGradient id="rightSageGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5B695B" />
            <stop offset="55%" stopColor="#728371" />
            <stop offset="100%" stopColor="#859683" />
          </linearGradient>

          <linearGradient id="leftPinkGrad" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#D79B94" />
            <stop offset="55%" stopColor="#E6B4AE" />
            <stop offset="100%" stopColor="#EEC4BF" />
          </linearGradient>
          <linearGradient id="rightPinkGrad" x1="100%" y1="15%" x2="0%" y2="85%">
            <stop offset="0%" stopColor="#D79B94" />
            <stop offset="55%" stopColor="#E6B4AE" />
            <stop offset="100%" stopColor="#EEC4BF" />
          </linearGradient>

          <linearGradient id="leftTerraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#AA5F56" />
            <stop offset="65%" stopColor="#BE736A" />
            <stop offset="100%" stopColor="#C98077" />
          </linearGradient>
          <linearGradient id="rightTerraGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#AA5F56" />
            <stop offset="65%" stopColor="#BE736A" />
            <stop offset="100%" stopColor="#C98077" />
          </linearGradient>
        </defs>

        {/* Back layer: Terracotta */}
        <path
          ref={leftTerraRef}
          d={PATHS.leftClosed}
          fill="url(#leftTerraGrad)"
        />
        <path
          ref={rightTerraRef}
          d={PATHS.rightClosed}
          fill="url(#rightTerraGrad)"
        />

        {/* Middle layer: Blush Pink */}
        <path
          ref={leftPinkRef}
          d={PATHS.leftClosed}
          fill="url(#leftPinkGrad)"
          style={{ filter: "drop-shadow(0 6px 14px rgba(34, 24, 20, 0.16))" }}
        />
        <path
          ref={rightPinkRef}
          d={PATHS.rightClosed}
          fill="url(#rightPinkGrad)"
          style={{ filter: "drop-shadow(0 6px 14px rgba(34, 24, 20, 0.16))" }}
        />

        {/* Front layer: Sage Green */}
        <path
          ref={leftSageRef}
          d={PATHS.leftClosed}
          fill="url(#leftSageGrad)"
          style={{ filter: "drop-shadow(0 8px 18px rgba(24, 30, 24, 0.18))" }}
        />
        <path
          ref={rightSageRef}
          d={PATHS.rightClosed}
          fill="url(#rightSageGrad)"
          style={{ filter: "drop-shadow(0 8px 18px rgba(24, 30, 24, 0.18))" }}
        />
      </svg>
    </div>
  );
}
