import owlAsset from "@/assets/lexiq-owl-transparent.png.asset.json";

export type NoxMood = "idle" | "happy" | "encourage" | "thinking" | "excited";

type NoxProps = {
  message?: string;
  mood?: NoxMood;
  size?: number;
  speaking?: boolean;
  intro?: boolean;
  playful?: boolean;
};

/** One original owl image: deliberately stationary in every mood. */
export function Nox({ message, size = 96 }: NoxProps) {
  return (
    <div className="flex items-end gap-3">
      <img
        src={owlAsset.url}
        alt="Knox the owl"
        width={size}
        height={size}
        fetchPriority="high"
        className="shrink-0 object-contain"
        style={{ width: size, height: size }}
        draggable={false}
      />
      {message && (
        <div className="relative mb-2 max-w-[220px] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-2.5 text-sm shadow-lg">
          <span aria-hidden className="absolute -left-1.5 bottom-3 h-3 w-3 rotate-45 border-b border-l border-border bg-card" />
          {message}
        </div>
      )}
    </div>
  );
}
