"use client";

import Image from "next/image";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function ProductGallery({ name, images, drawing }: { name: string; images: string[]; drawing: string | null }) {
  const photos = images.filter((i) => i !== drawing);
  const [active, setActive] = useState(0);
  const main = photos[active];
  return (
    <Tabs defaultValue={photos.length ? "photos" : "drawing"} className="w-full">
      <TabsList>
        {photos.length > 0 && <TabsTrigger value="photos">Product</TabsTrigger>}
        {drawing && <TabsTrigger value="drawing">Technical drawing</TabsTrigger>}
      </TabsList>
      {photos.length > 0 && (
        <TabsContent value="photos" className="mt-3">
          <div className="relative aspect-square overflow-hidden rounded-md border bg-surface">
            <Image src={main} alt={name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-contain p-[6%] mix-blend-multiply" />
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={cn("relative size-16 overflow-hidden rounded-sm border bg-surface", i === active && "ring-2 ring-primary")}
                >
                  <Image src={src} alt="" fill sizes="64px" className="object-contain p-1 mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </TabsContent>
      )}
      {drawing && (
        <TabsContent value="drawing" className="mt-3">
          <div className="relative aspect-square overflow-hidden rounded-md border bg-white">
            <Image src={drawing} alt={`${name} — technical drawing`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-contain p-[4%]" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">All dimensions in mm. Drawing not to scale.</p>
        </TabsContent>
      )}
    </Tabs>
  );
}
