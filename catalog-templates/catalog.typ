// Acron product catalog. Compiled by scripts/build-catalogs.mjs:
//   typst compile --root . --font-path catalog-templates/fonts --input data=/.catalog-cache/<id>.json catalog-templates/catalog.typ out.pdf
// Data shape: see buildCatalogData() in scripts/build-catalogs.mjs. Never edit product facts here.
#import "lib.typ": *

#let data = json(sys.inputs.at("data"))
#let meta = data.meta
#let fin = data.finishes

// ---------------------------------------------------------------- cover
#page(paper: "a4", margin: 0pt, header: none, footer: none, fill: graphite)[
  #set text(font: "Inter", fill: white)
  #place(top + left, dx: 16mm, dy: 16mm, image("/public/brand/acron-logo-light.svg", width: 62mm))
  #place(top + left, dx: 16mm, dy: 62mm, block(width: 175mm)[
    #rect(width: 20mm, height: 1.6mm, fill: red, stroke: none)
    #v(7mm)
    #text(font: heading-font, weight: 800, size: 32pt, meta.title)
    #v(3mm)
    #text(size: 12pt, fill: rgb("#c9cdd2"), meta.subtitle)
    #v(8mm)
    #text(size: 8.5pt, fill: steel, tracking: 0.08em)[#upper[#meta.count products · Edition #meta.edition]]
  ])
  #if meta.cover != none {
    place(bottom + left, block(width: 100%, height: 128mm, clip: true, image(meta.cover, width: 100%, height: 128mm, fit: "cover")))
    place(bottom + left, dy: -100mm, rect(width: 100%, height: 28mm, fill: gradient.linear((graphite, 0%), (graphite.transparentize(100%), 100%), dir: ttb), stroke: none))
  }
  #place(bottom + left, rect(width: 100%, height: 22mm, fill: graphite, stroke: none))
  #place(bottom + left, rect(width: 100%, height: 0.8mm, fill: red, stroke: none), dy: -22mm)
  #place(bottom + left, dx: 16mm, dy: -9mm)[
    #text(size: 10pt, weight: 600, meta.site) #h(5mm) #text(size: 9pt, fill: rgb("#c9cdd2"))[#meta.phone · #meta.email]
  ]
]

#show: base-page.with(meta)

// headings: H1 = category opener (new page), H2 = sub-category band
#let opener-images = (:)
#for sec in data.sections { opener-images.insert(sec.label, sec.at("image", default: none)) }
#show heading.where(level: 1): it => {
  pagebreak(weak: true)
  let img = if it.body.has("text") { opener-images.at(it.body.text, default: none) } else { none }
  if img != none {
    block(width: 100%, height: 62mm, radius: 2pt, clip: true, below: 6mm, image(img, width: 100%, height: 62mm, fit: "cover"))
  }
  block(below: 5mm)[
    #rect(width: 14mm, height: 1.2mm, fill: red, stroke: none)
    #v(2.5mm)
    #text(font: heading-font, weight: 800, size: 22pt, it.body)
  ]
}
#show heading.where(level: 2): it => block(above: 6mm, below: 3mm, sticky: true, width: 100%)[
  #text(font: heading-font, weight: 700, size: 12pt, it.body)
  #v(-2mm)
  #line(length: 100%, stroke: 0.5pt + border)
]

// ---------------------------------------------------------------- contents
#page[
  #eyebrow[Contents]
  #v(3mm)
  #text(font: heading-font, weight: 800, size: 20pt)[#meta.title]
  #v(6mm)
  #show outline.entry.where(level: 1): it => { v(3mm); strong(it) }
  #outline(title: none, depth: 2, indent: 5mm)
  #v(1fr)
  #block(fill: surface, inset: 5mm, radius: 2pt, width: 100%)[
    #eyebrow[How to order]
    #v(1.5mm)
    Quote any SKU on WhatsApp #strong(meta.phone) — share the code, finish and quantity. Full specifications, drawings and
    single-page technical data sheets for every product are at #strong(meta.site). Specifications may change without notice;
    confirm critical dimensions before fabrication.
  ]
]

// ---------------------------------------------------------------- product card
#let card(p) = block(width: 100%, height: 79mm, stroke: 0.6pt + border, radius: 2pt, clip: true, breakable: false)[
  #block(width: 100%, height: 40mm, fill: white, inset: 3mm)[
    #align(center + horizon)[
      #if p.image != none { image(p.image, height: 100%, fit: "contain") } else { mono(size: 13pt, fill: muted, p.sku) }
    ]
  ]
  #v(-1.2mm)
  #line(length: 100%, stroke: 0.6pt + border)
  #v(-1.2mm)
  #block(inset: (x: 3mm, top: 2.4mm), width: 100%)[
    #grid(columns: (1fr, auto), align: (left + horizon, right + horizon), mono(size: 7.3pt, fill: red, weight: 500, p.sku), finish-dots(fin, p.finishes))
    #v(0.8mm)
    #block(height: 8.2mm, clip: true, text(font: heading-font, weight: 700, size: 9pt, p.name))
    #v(0.4mm)
    #spec-table(p.specs.slice(0, calc.min(5, p.specs.len())), size: 6.6pt)
  ]
]

// ---------------------------------------------------------------- body
#for sec in data.sections {
  [= #sec.label]
  text(size: 10pt, fill: muted, sec.blurb)
  v(1mm)
  text(size: 8pt, fill: muted)[#sec.count products in #sec.subs.len() groups]
  for sub in sec.subs {
    [== #sub.label]
    grid(columns: (1fr, 1fr, 1fr), gutter: 3.5mm, ..sub.products.map(card))
  }
}

// ---------------------------------------------------------------- finishes + back page
#pagebreak()
#eyebrow[Finishes]
#v(2mm)
#text(font: heading-font, weight: 800, size: 18pt)[Finish range]
#v(5mm)
#grid(
  columns: (1fr, 1fr, 1fr, 1fr),
  gutter: 5mm,
  ..data.finish_list.map(f => block(stroke: 0.6pt + border, radius: 2pt, inset: 4mm, width: 100%)[
    #box(circle(radius: 7mm, fill: rgb(f.hex), stroke: 0.5pt + rgb("#0000002a")))
    #v(2mm)
    #text(weight: 600, f.label)
  ]),
)
#v(1fr)
#block(fill: graphite, inset: 8mm, radius: 2pt, width: 100%)[
  #set text(fill: white)
  #image("/public/brand/acron-logo-light.svg", width: 50mm)
  #v(4mm)
  #grid(columns: (1fr, 1fr), gutter: 6mm,
    [#eyebrow(fill: steel)[Address] \ #meta.address],
    [#eyebrow(fill: steel)[Sales] \ WhatsApp / Call #meta.phone \ #meta.email \ #strong(meta.site)],
  )
  #v(3mm)
  #text(size: 7pt, fill: steel)[#meta.roles · Generated #meta.generated from the Acron product database.]
]
