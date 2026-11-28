import { z } from "zod";

/** Single source of truth for product data (data/products/*.json). Website + Typst catalogs read this. */

export const CATEGORY_IDS = ["glass-hardware", "slim-profiles", "railing-profiles"] as const;
export const CategoryId = z.enum(CATEGORY_IDS);

export const FINISH_IDS = [
  "ss-satin", "ss-polish", "black-matt", "bright-gold-brush", "rose-gold-brush", "champagne-brush",
  "gold", "rose-gold", "epoxy-coated", "mirror-brass", "mill-finish",
] as const;
export const FinishId = z.enum(FINISH_IDS);

const Range = z
  .object({ min: z.number().positive(), max: z.number().positive() })
  .refine((r) => r.max >= r.min, "max must be >= min");

const WebPath = z.string().regex(/^\/[\w\-./]+\.(webp|png|jpg|jpeg|svg)$/, "must be a /public-relative image path");

export const VariantSchema = z.object({
  label: z.string().min(1),
  finish: FinishId.optional(),
  price_inr: z.number().nonnegative().nullable(),
});

export const ProductSchema = z
  .object({
    sku_code: z.string().regex(/^[A-Z]{2,5}(-[A-Z0-9]{1,6})+$/, "SKU like AR-001A, ARDL-19, ACR-RP-3498"),
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    name: z.string().min(3).max(120),
    category: CategoryId,
    sub_category: z.string().regex(/^[a-z0-9-]+$/),
    finishes: z.array(FinishId),
    material_grade: z.string().nullable(),
    glass_thickness_mm: Range.nullable(),
    load_capacity_kg: z.number().positive().nullable(),
    dimensions_mm: z.string().nullable(),
    images: z.array(WebPath),
    technical_drawing: WebPath.nullable(),
    image_source: z.enum(["catalog-crop", "supplier", "licensed-stock", "ai-render", "3d-render", "own-photo"]).nullable().optional(),
    features: z.array(z.string()).default([]),
    specs: z.record(z.string(), z.string()).default({}),
    variants: z.array(VariantSchema).default([]),
    system_components: z.array(z.string()).default([]),
    weight_kg_per_12ft: Range.nullable().optional(),
    die_section_no: z.string().optional(),
    section_outline: WebPath.optional(),
    price_inr: z.number().nonnegative().nullable(),
    price_unit: z.enum(["pc", "ft", "set", "length"]),
    show_price: z.boolean().default(false),
    source_ref: z.string(),
    data_status: z.enum(["complete", "partial", "needs-review"]),
    manual: z.boolean().optional(),
  })
  .strict();

export type Product = z.infer<typeof ProductSchema>;
export type Variant = z.infer<typeof VariantSchema>;

export const FinishSchema = z.object({
  id: FinishId,
  label: z.string(),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  sheen: z.boolean().optional(),
});
export type Finish = z.infer<typeof FinishSchema>;

export const TaxonomySchema = z.object({
  categories: z.array(
    z.object({
      id: CategoryId,
      label: z.string(),
      blurb: z.string(),
      sub_categories: z.array(z.object({ id: z.string(), label: z.string() })),
    }),
  ),
});
export type Taxonomy = z.infer<typeof TaxonomySchema>;
