// Single-page Technical Data Sheet (one per SKU) -> public/tds/<slug>.pdf. Compiled by scripts/build-catalogs.mjs.
#import "lib.typ": *

#let data = json(sys.inputs.at("data"))
#let meta = data.meta
#let fin = data.finishes
#let p = data.product

#show: base-page.with((..meta, title: "Technical Data Sheet"))

#grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
  [
    #eyebrow[#p.category · #p.sub_label]
    #v(1.5mm)
    #text(font: heading-font, weight: 800, size: 19pt, p.name)
  ],
  mono(size: 13pt, fill: red, weight: 500, p.sku),
)
#v(4mm)

#grid(columns: (1fr, 1fr), gutter: 5mm,
  block(height: 88mm, width: 100%, stroke: 0.6pt + border, radius: 2pt, inset: 5mm)[
    #align(center + horizon, if p.image != none { image(p.image, height: 100%, fit: "contain") } else { mono(size: 16pt, fill: muted, p.sku) })
  ],
  block(height: 88mm, width: 100%, stroke: 0.6pt + border, radius: 2pt, inset: 5mm)[
    #if p.drawing != none [
      #align(center + horizon, image(p.drawing, height: 92%, fit: "contain"))
      #place(bottom + left, text(size: 6.5pt, fill: muted)[Dimensions in mm · not to scale])
    ] else [
      #align(center + horizon, text(fill: muted)[Drawing available on request])
    ]
  ],
)
#v(5mm)

#grid(columns: (1.15fr, 1fr), gutter: 7mm,
  [
    #eyebrow[Specifications]
    #v(1mm)
    #table(
      columns: (36mm, 1fr),
      stroke: (x, y) => (bottom: 0.5pt + border),
      fill: (x, y) => if calc.odd(y) { surface },
      inset: (x: 2mm, y: 2mm),
      ..p.specs.map(((k, v)) => (text(fill: muted, k), mono(size: 8pt, v))).flatten(),
    )
  ],
  [
    #if p.features.len() > 0 [
      #eyebrow[Features]
      #v(1mm)
      #for f in p.features.slice(0, calc.min(8, p.features.len())) [
        #box(width: 1.2mm, height: 1.2mm, fill: red, baseline: -0.4mm) #h(1.5mm) #f \
      ]
      #v(3mm)
    ]
    #if p.components.len() > 0 [
      #eyebrow[System components]
      #v(1mm)
      #for (i, c) in p.components.enumerate() [#mono(size: 7pt, fill: red, str(i + 1)) #h(1.5mm) #c \ ]
      #v(3mm)
    ]
    #if p.finishes.len() > 0 [
      #eyebrow[Available finishes]
      #v(1.5mm)
      #for id in p.finishes [#finish-dot(fin, id, r: 3.4pt) #h(1mm) #fin.at(id).label #h(4mm)]
    ]
  ],
)

#v(1fr)
#block(fill: surface, inset: 4.5mm, radius: 2pt, width: 100%)[
  *Bulk inquiry:* WhatsApp #meta.phone with code #mono(p.sku) #h(2mm) · #h(2mm) #meta.email
  #v(0.5mm)
  #text(size: 6.8pt, fill: muted)[#meta.site#p.url #h(1fr) Rev. #meta.generated]
]
