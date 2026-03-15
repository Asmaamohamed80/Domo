const specs = [
  { label: "DESIGNATION", value: "NEURAL HALO MK-VII" },
  { label: "SERIES", value: "PROMETHEUS" },
  { label: "COGNITIVE ARCH", value: "QUANTUM HYBRID" },
  { label: "NEURAL DENSITY", value: "4.7×10¹⁴ NODES" },
  { label: "POWER OUTPUT", value: "2.1 PETAWATTS" },
  { label: "OPTIC ARRAY", value: "MULTISPECTRAL" },
];

const DataPanel = ({ side }: { side: "left" | "right" }) => {
  const items = side === "left" ? specs.slice(0, 3) : specs.slice(3);
  const align = side === "left" ? "text-left" : "text-right";

  return (
    <div className={`flex flex-col gap-6 ${align}`}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className="animate-flicker-in"
          style={{ animationDelay: `${0.8 + i * 0.2}s`, opacity: 0 }}
        >
          <div className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase mb-1">
            {item.label}
          </div>
          <div className="font-display text-xs tracking-widest text-foreground">
            {item.value}
          </div>
          <div className="mt-2 h-px bg-border w-full" />
        </div>
      ))}
    </div>
  );
};

export default DataPanel;
