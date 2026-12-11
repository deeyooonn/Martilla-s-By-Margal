import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VENUE_CONFIG } from "@/config/venue";

export function LandingCourts() {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:gap-10">
      {Object.values(VENUE_CONFIG.courts).map((court) => (
        <Link
          key={court.id}
          href={`/hub?court=${court.id}`}
          aria-label={`Check ${court.name} availability`}
          className="group block min-w-0 rounded-control focus-visible:outline-offset-4"
        >
          <div className="aspect-[3/2] overflow-hidden rounded-control bg-paper-50">
            <Image
              src={court.wallImage}
              alt={court.wallImageAlt}
              width={960}
              height={640}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:pointer-fine:group-hover:scale-[1.025]"
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-4 border-b border-concrete-200 pb-3">
            <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className={`font-accent text-3xl font-extrabold italic leading-none ${
                court.id === "MARTA" ? "text-blue-700" : "text-red-600 dark:text-red-400"
              }`}>
                {court.name}
              </span>
              <span className="text-sm text-slate-600">{court.secondaryLabel}</span>
            </span>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} className="shrink-0 text-navy-900 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-1" />
          </div>
        </Link>
      ))}
    </div>
  );
}
