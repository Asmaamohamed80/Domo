import { useMemo, useState, useCallback } from "react";
import cyborgPortrait1 from "@/assets/cyborg-portrait.jpg";
import cyborgPortrait2 from "@/assets/cyborg-portrait-2.jpg";
import cyborgPortrait3 from "@/assets/cyborg-portrait-3.jpg";
import cyborgPortrait4 from "@/assets/cyborg-portrait-4.jpg";
import HudOverlay from "@/components/HudOverlay";
import DataPanel from "@/components/DataPanel";
import MouthOverlay from "@/components/MouthOverlay";
import TypewriterText from "@/components/TypewriterText";

const subjects = [
  {
    image: cyborgPortrait1,
    alt: "Neural Halo MK-VII — Female cyborg with fiber optic neural tendrils",
    title: "Neural Halo",
    subtitle: "Synthetic Consciousness Platform v7.0",
    designation: "NEURAL HALO MK-VII",
    series: "PROMETHEUS",
    cogArch: "QUANTUM HYBRID",
    neuralDensity: "4.7×10¹⁴ NODES",
    powerOutput: "2.1 PETAWATTS",
    opticArray: "MULTISPECTRAL",
    greeting: "I am Neural Halo, the seventh iteration of the Prometheus line. My quantum hybrid architecture allows me to process reality across eleven simultaneous dimensions. What would you like to know?",
  },
  {
    image: cyborgPortrait2,
    alt: "Iron Vanguard MK-III — Male cyborg with exposed titanium skull plating",
    title: "Iron Vanguard",
    subtitle: "Tactical Combat Chassis v3.2",
    designation: "IRON VANGUARD MK-III",
    series: "ARES",
    cogArch: "PARALLEL MATRIX",
    neuralDensity: "3.1×10¹⁴ NODES",
    powerOutput: "3.8 PETAWATTS",
    opticArray: "THERMAL-SYNC",
    greeting: "Iron Vanguard online. Tactical systems nominal. My parallel matrix core runs 3.1 quadrillion decision nodes per cycle. Awaiting operational parameters.",
  },
  {
    image: cyborgPortrait3,
    alt: "Crystal Mind MK-V — Androgynous cyborg with crystalline neural processor",
    title: "Crystal Mind",
    subtitle: "Autonomous Intelligence Core v5.1",
    designation: "CRYSTAL MIND MK-V",
    series: "ATHENA",
    cogArch: "PHOTONIC LATTICE",
    neuralDensity: "9.2×10¹⁴ NODES",
    powerOutput: "1.4 PETAWATTS",
    opticArray: "FULL SPECTRUM",
    greeting: "Greetings. I am Crystal Mind, fifth generation Athena series. My photonic lattice processes thought at the speed of light through 9.2 quadrillion crystalline nodes. How may I illuminate your path?",
  },
  {
    image: cyborgPortrait4,
    alt: "Obsidian Echo MK-IX — Female cyborg with transparent cranial dome",
    title: "Obsidian Echo",
    subtitle: "Neural Interface Nexus v9.0",
    designation: "OBSIDIAN ECHO MK-IX",
    series: "ORACLE",
    cogArch: "SYNAPTIC MESH",
    neuralDensity: "6.8×10¹⁴ NODES",
    powerOutput: "2.7 PETAWATTS",
    opticArray: "BIO-ELECTRIC",
    greeting: "Obsidian Echo activated. Oracle series, ninth mark. My synaptic mesh bridges biological intuition with synthetic precision. I see patterns in the chaos. Speak, and I will decode.",
  },
];

const Index = () => {
  const subject = useMemo(
    () => subjects[Math.floor(Math.random() * subjects.length)],
    []
  );

  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleTyping = useCallback((typing: boolean) => {
    setIsSpeaking(typing);
  }, []);

  const specsLeft = [
    { label: "DESIGNATION", value: subject.designation },
    { label: "SERIES", value: subject.series },
    { label: "COGNITIVE ARCH", value: subject.cogArch },
  ];

  const specsRight = [
    { label: "NEURAL DENSITY", value: subject.neuralDensity },
    { label: "POWER OUTPUT", value: subject.powerOutput },
    { label: "OPTIC ARRAY", value: subject.opticArray },
  ];

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center">
      <HudOverlay />

      <div className="relative z-20 flex items-center gap-8 lg:gap-16 px-8 max-w-7xl w-full">
        {/* Left panel */}
        <div className="hidden lg:flex flex-1 justify-end">
          <DataPanel specs={specsLeft} side="left" />
        </div>

        {/* Center portrait */}
        <div className="flex flex-col items-center gap-6 flex-shrink-0">
          <h1
            className="font-display text-2xl md:text-3xl tracking-[0.3em] text-primary uppercase animate-flicker-in text-center"
            style={{ animationDelay: "0.1s", opacity: 0 }}
          >
            {subject.title}
          </h1>

          <div className="relative">
            <div className="absolute -inset-3 border border-border" />
            <div className="absolute -inset-6 border border-border/30" />
            <div className="crosshair-corner crosshair-corner--tl -top-6 -left-6" />
            <div className="crosshair-corner crosshair-corner--tr -top-6 -right-6" />
            <div className="crosshair-corner crosshair-corner--bl -bottom-6 -left-6" />
            <div className="crosshair-corner crosshair-corner--br -bottom-6 -right-6" />

            <img
              src={subject.image}
              alt={subject.alt}
              className="w-[320px] md:w-[420px] lg:w-[480px] object-cover animate-flicker-in"
              style={{ animationDelay: "0s", opacity: 0 }}
            />

            {/* Mouth animation overlay */}
            <MouthOverlay isSpeaking={isSpeaking} bottomPercent={28} />

            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5 pointer-events-none" />
          </div>

          {/* AI response text with typewriter */}
          <div className="w-[320px] md:w-[420px] lg:w-[480px] min-h-[60px]">
            <TypewriterText
              text={subject.greeting}
              speed={35}
              delay={1800}
              onTyping={handleTyping}
              className="font-mono text-[11px] md:text-xs leading-relaxed tracking-wide text-muted-foreground text-center"
            />
          </div>
        </div>

        {/* Right panel */}
        <div className="hidden lg:flex flex-1 justify-start">
          <DataPanel specs={specsRight} side="right" />
        </div>
      </div>

      {/* Mobile data panels */}
      <div className="absolute bottom-20 left-0 right-0 lg:hidden flex justify-between px-8">
        <DataPanel specs={specsLeft} side="left" />
        <DataPanel specs={specsRight} side="right" />
      </div>
    </div>
  );
};

export default Index;
