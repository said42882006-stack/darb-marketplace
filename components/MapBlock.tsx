import { Navigation } from "lucide-react";

export default function MapBlock({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="w-full h-56 rounded-xl border border-line overflow-hidden">
        <iframe
          title={label}
          className="w-full h-full"
          loading="lazy"
          src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
        />
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-xl border border-teal/40 text-teal font-bold text-sm py-2.5 hover:bg-sand transition-colors"
      >
        <Navigation className="w-4 h-4" />
        {label}
      </a>
    </div>
  );
}
