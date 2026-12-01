import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Gauge, Fuel } from "lucide-react";

type VehicleCardProps = {
  vehicle: {
    _id?: string;
    slug: string;
    brand: string;
    model: string;
    version?: string;
    year: number;
    mileageKm: number;
    energyType: string;
    price: number;
    currency: string;
    images?: Array<{ secureUrl: string; alt?: string }>;
  };
};

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const image = vehicle.images?.[0];
  const formattedPrice = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: vehicle.currency,
    maximumFractionDigits: 0,
  }).format(vehicle.price);

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-border bg-surface">
      <Link href={`/inventory/${vehicle.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-zinc-200">
          {image ? (
            <Image
              src={image.secureUrl}
              alt={image.alt || `${vehicle.brand} ${vehicle.model}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
              Aucun visuel disponible
            </div>
          )}
          <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground opacity-0 transition-opacity group-hover:opacity-100">
            <ArrowUpRight size={18} />
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{vehicle.brand}</p>
              <h3 className="mt-1 text-xl font-semibold">{vehicle.model} {vehicle.version}</h3>
            </div>
            <p className="whitespace-nowrap text-lg font-semibold">{formattedPrice}</p>
          </div>
          <div className="mt-5 flex items-center gap-5 border-t border-border pt-4 text-xs text-muted">
            <span>{vehicle.year}</span>
            <span className="flex items-center gap-1.5"><Gauge size={14} />{new Intl.NumberFormat("fr-FR").format(vehicle.mileageKm)} km</span>
            <span className="flex items-center gap-1.5 capitalize"><Fuel size={14} />{({
              petrol: "Essence", diesel: "Diesel", electric: "Électrique", hybrid: "Hybride",
              plugin_hybrid: "Hybride rechargeable", hydrogen: "Hydrogène", other: "Autre",
            } as Record<string, string>)[vehicle.energyType] ?? vehicle.energyType}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
