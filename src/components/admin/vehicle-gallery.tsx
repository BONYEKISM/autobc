"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, Upload, X } from "lucide-react";

export type VehicleImage = {
  url: string;
  secureUrl: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  alt?: string;
  position: number;
};

export function VehicleGallery({
  initialImages = [],
  onChange,
}: {
  initialImages?: VehicleImage[];
  onChange: (images: VehicleImage[]) => void;
}) {
  const [images, setImages] = useState<VehicleImage[]>([...initialImages].sort((a, b) => a.position - b.position));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function update(next: VehicleImage[]) {
    const ordered = next.map((image, position) => ({ ...image, position }));
    setImages(ordered);
    onChange(ordered);
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");

    try {
      const signatureResponse = await fetch("/api/admin/uploads/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "autobc/vehicles" }),
      });
      if (!signatureResponse.ok) throw new Error("Impossible d'autoriser le téléversement.");
      const signature = await signatureResponse.json();

      const uploaded: VehicleImage[] = [];
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.set("file", file);
        form.set("timestamp", String(signature.timestamp));
        form.set("signature", signature.signature);
        form.set("api_key", signature.apiKey);
        form.set("folder", signature.folder);

        const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, {
          method: "POST",
          body: form,
        });
        if (!response.ok) throw new Error("Une ou plusieurs images n'ont pas pu être téléversées.");
        const result = await response.json();
        uploaded.push({
          url: result.secure_url,
          secureUrl: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          position: images.length + uploaded.length,
        });
      }
      update([...images, ...uploaded]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Le téléversement a échoué.");
    } finally {
      setUploading(false);
    }
  }

  function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  function remove(index: number) {
    update(images.filter((_, imageIndex) => imageIndex !== index));
  }

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Galerie du véhicule</p>
        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium">
          {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <Upload size={16} />}
          Téléverser
          <input type="file" accept="image/*" multiple disabled={uploading} className="sr-only" onChange={(event) => upload(event.target.files)} />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-red-600">{error}</p>}
      {images.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <div key={image.publicId} className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="relative aspect-16/10">
                <Image src={image.secureUrl} alt={image.alt || `Image du véhicule ${index + 1}`} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                {index === 0 && <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-1 text-[10px] font-semibold uppercase text-accent-foreground">Couverture</span>}
              </div>
              <div className="flex items-center justify-between p-2">
                <div className="flex gap-1">
                  <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border disabled:opacity-30" aria-label="Déplacer l'image à gauche"><ArrowLeft size={14} /></button>
                  <button type="button" disabled={index === images.length - 1} onClick={() => move(index, 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border disabled:opacity-30" aria-label="Déplacer l'image à droite"><ArrowRight size={14} /></button>
                </div>
                <button type="button" onClick={() => remove(index)} className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600" aria-label="Supprimer l'image"><X size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted">Aucune image téléversée</div>
      )}
    </div>
  );
}
