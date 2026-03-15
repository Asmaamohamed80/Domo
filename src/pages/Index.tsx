import cyborgPortrait from "@/assets/cyborg-portrait.jpg";
import HudOverlay from "@/components/HudOverlay";
import DataPanel from "@/components/DataPanel";

const Index = () => {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center">
      <HudOverlay />

      {/* Main content grid */}
      <div className="relative z-20 flex items-center gap-8 lg:gap-16 px-8 max-w-7xl w-full">
        {/* Left panel */}
        <div className="hidden lg:flex flex-1 justify-end">
          <DataPanel side="left" />
        </div>

        {/* Center portrait */}
        <div className="flex flex-col items-center gap-6 flex-shrink-0">
          {/* Title */}
          <h1
            className="font-display text-2xl md:text-3xl tracking-[0.3em] text-primary uppercase animate-flicker-in text-center"
            style={{ animationDelay: "0.1s", opacity: 0 }}
          >
            Neural Halo
          </h1>

          {/* Portrait frame */}
          <div className="relative">
            {/* Outer frame */}
            <div className="absolute -inset-3 border border-border" />
            <div className="absolute -inset-6 border border-border/30" />

            {/* Corner markers on outer frame */}
            <div className="crosshair-corner crosshair-corner--tl -top-6 -left-6" />
            <div className="crosshair-corner crosshair-corner--tr -top-6 -right-6" />
            <div className="crosshair-corner crosshair-corner--bl -bottom-6 -left-6" />
            <div className="crosshair-corner crosshair-corner--br -bottom-6 -right-6" />

            {/* Image */}
            <img
              src={cyborgPortrait}
              alt="Neural Halo MK-VII — Female cyborg with fiber optic neural tendrils"
              className="w-[320px] md:w-[420px] lg:w-[480px] object-cover animate-flicker-in"
              style={{ animationDelay: "0s", opacity: 0 }}
            />

            {/* Scan overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5 pointer-events-none" />
          </div>

          {/* Subtitle */}
          <p
            className="font-mono text-[10px] tracking-[0.4em] text-muted-foreground uppercase animate-flicker-in text-center"
            style={{ animationDelay: "1.2s", opacity: 0 }}
          >
            Synthetic Consciousness Platform v7.0
          </p>
        </div>

        {/* Right panel */}
        <div className="hidden lg:flex flex-1 justify-start">
          <DataPanel side="right" />
        </div>
      </div>

      {/* Mobile data panels */}
      <div className="absolute bottom-20 left-0 right-0 lg:hidden flex justify-between px-8">
        <DataPanel side="left" />
        <DataPanel side="right" />
      </div>
    </div>
  );
};

export default Index;
