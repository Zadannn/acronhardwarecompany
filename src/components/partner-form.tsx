"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { site, whatsappLink } from "@/lib/site";

const TYPES = ["Dealer / Distributor", "Fabricator / Installer", "Architect / Interior Designer", "Builder / Contractor", "Other"];
const INTERESTS = ["Glass Hardware", "Slim Profiles", "Railing Profiles"];

/**
 * Static-site friendly B2B form: composes a structured message and hands it to WhatsApp (primary)
 * or email (fallback). No backend or third-party form service required.
 */
export function PartnerForm() {
  const [type, setType] = useState(TYPES[0]);
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function compose(form: HTMLFormElement) {
    const d = new FormData(form);
    const name = String(d.get("name") ?? "").trim();
    const phone = String(d.get("phone") ?? "").trim();
    if (!name || !/^[+\d][\d\s-]{7,}$/.test(phone)) {
      setError("Please enter your name and a valid phone number.");
      return null;
    }
    setError(null);
    return [
      `Partner inquiry — ${type}`,
      `Name: ${name}`,
      d.get("company") && `Company: ${d.get("company")}`,
      `Phone: ${phone}`,
      d.get("email") && `Email: ${d.get("email")}`,
      d.get("city") && `City / State: ${d.get("city")}`,
      d.get("gst") && `GSTIN: ${d.get("gst")}`,
      interests.length && `Interested in: ${interests.join(", ")}`,
      d.get("message") && `Message: ${d.get("message")}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const text = compose(e.currentTarget);
        if (text) window.open(whatsappLink(text), "_blank", "noopener");
      }}
    >
      <div className="sm:col-span-2">
        <Label className="eyebrow mb-2 block">I am a</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="h-11 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Field name="name" label="Full name *" autoComplete="name" required />
      <Field name="company" label="Company / firm" autoComplete="organization" />
      <Field name="phone" label="Phone / WhatsApp *" type="tel" autoComplete="tel" required />
      <Field name="email" label="Email" type="email" autoComplete="email" />
      <Field name="city" label="City / State" autoComplete="address-level2" />
      <Field name="gst" label="GSTIN (optional)" />
      <fieldset className="sm:col-span-2">
        <legend className="eyebrow mb-2">Interested in</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = interests.includes(i);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                onClick={() => setInterests(on ? interests.filter((x) => x !== i) : [...interests, i])}
                className={`rounded-sm border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary/5 text-primary" : "hover:bg-surface"}`}
              >
                {i}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <Label htmlFor="message" className="eyebrow mb-2 block">Project / requirement</Label>
        <Textarea id="message" name="message" rows={4} placeholder="Monthly volumes, project details, products you need…" />
      </div>
      {error && <p className="text-sm text-destructive sm:col-span-2" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" size="lg" className="h-11 bg-whatsapp text-white hover:bg-whatsapp-hover">
          <WhatsAppIcon className="size-5" /> Send via WhatsApp
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="h-11"
          onClick={(e) => {
            const text = compose(e.currentTarget.form!);
            if (text) window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Partner inquiry — ${type}`)}&body=${encodeURIComponent(text)}`;
          }}
        >
          <Mail className="size-4" /> Send via email
        </Button>
      </div>
    </form>
  );
}

function Field({ name, label, ...rest }: { name: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div>
      <Label htmlFor={name} className="eyebrow mb-2 block">{label}</Label>
      <Input id={name} name={name} className="h-11" {...rest} />
    </div>
  );
}
