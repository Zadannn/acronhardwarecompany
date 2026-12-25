/** Company + site constants. Edit here; every page, JSON-LD block and catalog reads these. */
export const site = {
  name: "Acron Hardware Company",
  shortName: "Acron",
  url: "https://acronhardwarecompany.com",
  tagline: "Premium Glass Door Hardware Solutions",
  description:
    "Manufacturer, importer and wholesale distributor of SS 304 glass hardware, slim aluminium profile systems and glass railing profiles. Delhi, India.",
  phone: "+91 98101 93200",
  phoneE164: "+919810193200",
  whatsapp: "919810193200", // wa.me format (owner's WhatsApp)
  email: "sales@acronhardwarecompany.com", // placeholder until a domain mailbox is set up
  legacyEmail: "acronhardwarecompany@gmail.com",
  address: {
    street: "F-17, Shubhash Chowk, Laxmi Nagar",
    city: "Delhi",
    region: "Delhi",
    postalCode: "110092",
    country: "IN",
  },
  mapsQuery: "F-17 Shubhash Chowk, Laxmi Nagar, Delhi 110092",
  stats: { customers: "40K+", years: "8+" },
  /** Footer year. Hard-coded because Cache Components rejects `new Date()` during prerender. */
  copyrightYear: 2026,
  roles: ["Manufacturer", "Importer", "Wholesaler", "Distributor"],
  /** Global price switch. Per-product `show_price` must also be true to render a price. */
  showPrices: false,
} as const;

export function whatsappLink(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}
