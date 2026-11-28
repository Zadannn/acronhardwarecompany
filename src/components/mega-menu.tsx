import Image from "next/image";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export type MegaCategory = {
  id: string;
  label: string;
  blurb: string;
  image: string;
  count: number;
  subs: { id: string; label: string; count: number }[];
};

/** Desktop mega menu: one panel per range with sub-categories + feature image. */
export function MegaMenu({ categories, extra }: { categories: MegaCategory[]; extra: { href: string; label: string }[] }) {
  return (
    <NavigationMenu viewport={false} className="hidden flex-1 lg:flex">
      <NavigationMenuList className="gap-0.5">
        {categories.map((c) => (
          <NavigationMenuItem key={c.id}>
            <NavigationMenuTrigger className="h-9 bg-transparent px-2.5 text-sm font-medium text-foreground/80 hover:bg-surface data-[state=open]:bg-surface">
              {c.label.replace("Aluminium ", "").replace("Glass Railing Profiles", "Railing")}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-[640px] grid-cols-[1fr_220px] gap-0">
                <div className="p-4">
                  <p className="eyebrow mb-3">{c.label}</p>
                  <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                    {c.subs.map((s) => (
                      <li key={s.id}>
                        <NavigationMenuLink asChild>
                          <Link href={`/products?category=${c.id}&sub=${c.id}/${s.id}`} className="flex flex-row items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-surface">
                            <span>{s.label}</span>
                            <span className="font-mono text-[11px] text-muted-foreground">{s.count}</span>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                  <NavigationMenuLink asChild>
                    <Link href={`/products?category=${c.id}`} className="mt-3 inline-flex flex-row px-2 text-sm font-semibold text-primary">
                      View all {c.count} products →
                    </Link>
                  </NavigationMenuLink>
                </div>
                <Link href={`/products?category=${c.id}`} className="relative flex flex-col justify-end overflow-hidden rounded-r-md bg-graphite p-4">
                  <Image src={c.image} alt="" fill sizes="220px" className="object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <p className="relative text-xs leading-snug text-white/90">{c.blurb}</p>
                </Link>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        {extra.map((n) => (
          <NavigationMenuItem key={n.href}>
            <NavigationMenuLink asChild>
              <Link href={n.href} className="rounded-sm px-2.5 py-2 text-sm font-medium text-foreground/80 hover:bg-surface hover:text-foreground">
                {n.label}
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
