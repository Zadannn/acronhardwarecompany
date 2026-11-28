// Shared Acron design tokens + components for catalog.typ and tds.typ (mirror src/app/globals.css).
#let red = rgb("#d4141c")
#let graphite = rgb("#1c2128")
#let ink = rgb("#0e1116")
#let surface = rgb("#f6f7f8")
#let border = rgb("#e3e5e8")
#let muted = rgb("#5b6470")
#let steel = rgb("#8e959e")

#let mono(body, ..args) = text(font: "JetBrains Mono", ..args, body)
#let heading-font = "Manrope"
#let eyebrow(body, fill: muted) = text(size: 6.8pt, weight: 600, tracking: 0.12em, fill: fill, upper(body))

#let finish-dot(fin, id, r: 2.7pt) = {
  let f = fin.at(id, default: none)
  if f != none {
    box(baseline: 0.5pt, circle(radius: r, fill: rgb(f.hex), stroke: 0.4pt + rgb("#0000002a")))
  }
}

#let finish-dots(fin, ids) = for (i, id) in ids.enumerate() {
  if i > 0 { h(1.4pt) }
  finish-dot(fin, id)
}

#let spec-table(rows, size: 7pt, label-width: auto) = table(
  columns: (label-width, 1fr),
  stroke: none,
  inset: (x: 0pt, y: 1.2pt),
  column-gutter: 3mm,
  ..rows.map(((k, v)) => (text(size: size, fill: muted, k), mono(size: size, v))).flatten(),
)

#let base-page(meta, body, show-header: true) = {
  set document(title: meta.title, author: meta.company)
  set text(font: "Inter", size: 8.5pt, fill: ink, lang: "en")
  set par(leading: 0.55em)
  set page(
    paper: "a4",
    margin: (top: 22mm, bottom: 17mm, x: 13mm),
    header: if show-header {
      context {
        let h1 = query(selector(heading.where(level: 1)).before(here()))
        block(width: 100%, below: 0pt)[
          #grid(
            columns: (1fr, auto),
            align: (left + horizon, right + horizon),
            image("/public/brand/acron-logo-compact.svg", height: 6.5mm),
            if h1.len() > 0 { eyebrow(h1.last().body) } else { eyebrow(meta.title) },
          )
          #v(-1mm)
          #line(length: 100%, stroke: 0.5pt + border)
        ]
      }
    },
    footer: context {
      set text(size: 7pt, fill: muted)
      line(length: 100%, stroke: 0.5pt + border)
      v(-1.5mm)
      grid(
        columns: (1fr, auto),
        [#text(fill: ink, weight: 600, meta.site) #h(3mm) #meta.phone #h(3mm) #meta.email],
        mono(size: 7pt, fill: ink, str(here().page())),
      )
    },
  )
  body
}
