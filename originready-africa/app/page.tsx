"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleAlert,
  FileCheck2,
  Globe2,
  Info,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

type Material = {
  id: number;
  name: string;
  origin: "african" | "non-african";
  cost: number;
};

type Criterion =
  | "wholly-obtained"
  | "regional-value"
  | "tariff-shift"
  | "specific-process";

const countries = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "Rwanda",
  "South Africa",
  "Côte d’Ivoire",
  "Senegal",
  "Cameroon",
  "Zambia",
  "Uganda",
];

const evidenceItems = [
  { id: "hs", label: "HS code reviewed or confirmed" },
  { id: "bom", label: "Bill of materials or ingredient list" },
  { id: "invoices", label: "Supplier invoices and receipts" },
  { id: "production", label: "Production or processing records" },
  { id: "supplier", label: "Supplier origin declarations" },
  { id: "exporter", label: "Exporter registration details" },
];

const hsCandidates = [
  { terms: ["cocoa bean", "cocoa beans"], code: "1801", name: "Cocoa beans, whole or broken" },
  { terms: ["cashew"], code: "0801", name: "Coconuts, Brazil nuts and cashew nuts" },
  { terms: ["t-shirt", "tshirt", "tee shirt"], code: "6109", name: "T-shirts, singlets and other vests, knitted or crocheted" },
  { terms: ["soap"], code: "3401", name: "Soap and organic surface-active products" },
  { terms: ["leather shoe", "leather footwear"], code: "6403", name: "Footwear with outer soles and uppers of leather" },
  { terms: ["coffee bean", "coffee beans"], code: "0901", name: "Coffee, whether or not roasted or decaffeinated" },
];

const criterionLabels: Record<Criterion, string> = {
  "wholly-obtained": "Wholly obtained",
  "regional-value": "Regional value content",
  "tariff-shift": "Change in tariff classification",
  "specific-process": "Specific processing requirement",
};

function LogoMark() {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#123f35] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]">
      <Globe2 className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

export default function Home() {
  const [origin, setOrigin] = useState("Nigeria");
  const [destination, setDestination] = useState("Ghana");
  const [product, setProduct] = useState("");
  const [description, setDescription] = useState("");
  const [hsCode, setHsCode] = useState("");
  const [criterion, setCriterion] = useState<Criterion>("regional-value");
  const [threshold, setThreshold] = useState(40);
  const [checkedEvidence, setCheckedEvidence] = useState<string[]>([]);
  const [assessed, setAssessed] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([
    { id: 1, name: "", origin: "african", cost: 0 },
    { id: 2, name: "", origin: "non-african", cost: 0 },
  ]);

  const suggestedHs = useMemo(() => {
    const search = `${product} ${description}`.toLowerCase();
    return hsCandidates.find((candidate) =>
      candidate.terms.some((term) => search.includes(term)),
    );
  }, [product, description]);

  const totalMaterialCost = useMemo(
    () => materials.reduce((total, material) => total + Number(material.cost || 0), 0),
    [materials],
  );
  const africanMaterialCost = useMemo(
    () =>
      materials
        .filter((material) => material.origin === "african")
        .reduce((total, material) => total + Number(material.cost || 0), 0),
    [materials],
  );
  const indicativeRegionalShare = totalMaterialCost
    ? Math.round((africanMaterialCost / totalMaterialCost) * 100)
    : 0;

  const readiness = useMemo(() => {
    let score = 0;
    if (origin && destination && origin !== destination) score += 15;
    if (product.trim()) score += 10;
    if (description.trim().length >= 30) score += 10;
    if (hsCode.trim() || suggestedHs) score += 10;
    if (criterion) score += 10;
    if (materials.some((material) => material.name.trim() && material.cost > 0)) score += 10;
    score += Math.round((checkedEvidence.length / evidenceItems.length) * 35);
    return Math.min(score, 100);
  }, [origin, destination, product, description, hsCode, suggestedHs, criterion, materials, checkedEvidence]);

  const gaps = useMemo(() => {
    const items: string[] = [];
    if (!product.trim()) items.push("Add the product’s commercial name.");
    if (description.trim().length < 30) items.push("Describe the product and how it is made in more detail.");
    if (!hsCode.trim() && !suggestedHs) items.push("Add or obtain an expert-reviewed HS classification.");
    if (!materials.some((material) => material.name.trim() && material.cost > 0))
      items.push("Add material or ingredient costs to create an indicative origin profile.");
    evidenceItems
      .filter((item) => !checkedEvidence.includes(item.id))
      .slice(0, 3)
      .forEach((item) => items.push(`Prepare: ${item.label.toLowerCase()}.`));
    if (criterion === "regional-value" && indicativeRegionalShare < threshold)
      items.push(`The current indicative African-material share is below the ${threshold}% working threshold.`);
    return items;
  }, [product, description, hsCode, suggestedHs, materials, checkedEvidence, criterion, indicativeRegionalShare, threshold]);

  const updateMaterial = (id: number, patch: Partial<Material>) => {
    setMaterials((current) =>
      current.map((material) => (material.id === id ? { ...material, ...patch } : material)),
    );
    setAssessed(false);
  };

  const addMaterial = () => {
    setMaterials((current) => [
      ...current,
      { id: Date.now(), name: "", origin: "african", cost: 0 },
    ]);
  };

  const loadSample = () => {
    setOrigin("Nigeria");
    setDestination("Ghana");
    setProduct("Cocoa beans");
    setDescription(
      "Dried cocoa beans grown, harvested and fermented by a cooperative in Ondo State, Nigeria, then packed locally for export.",
    );
    setHsCode("1801");
    setCriterion("wholly-obtained");
    setThreshold(40);
    setMaterials([
      { id: 11, name: "Cocoa beans", origin: "african", cost: 850000 },
      { id: 12, name: "Jute export bags", origin: "african", cost: 50000 },
    ]);
    setCheckedEvidence(["hs", "bom", "invoices", "production"]);
    setAssessed(false);
  };

  const toggleEvidence = (id: string, active: boolean) => {
    setCheckedEvidence((current) =>
      active ? [...new Set([...current, id])] : current.filter((item) => item !== id),
    );
    setAssessed(false);
  };

  const selectedHs = hsCode.trim() || suggestedHs?.code || "Not yet identified";
  const reportId = `ORA-${origin.slice(0, 2).toUpperCase()}-${destination.slice(0, 2).toUpperCase()}-${String(product.length * 37 + readiness).padStart(4, "0")}`;

  return (
    <main className="min-h-screen bg-[#f5f2e9] text-[#16312b]">
      <header className="no-print border-b border-[#16312b]/10 bg-[#f5f2e9]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label="OriginReady Africa home">
            <LogoMark />
            <span>
              <span className="block text-[15px] font-bold tracking-[-0.02em]">OriginReady Africa</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#597068]">Pilot workspace</span>
            </span>
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-[#16312b]/12 bg-white/60 px-3 py-1.5 text-xs font-medium text-[#48645b] sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            Readiness support—not certification
          </div>
        </div>
      </header>

      <section id="top" className="no-print overflow-hidden border-b border-[#16312b]/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1.12fr_.88fr] lg:py-14">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c7a94a]/35 bg-[#fff9df] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#715d1e]">
              <Sparkles className="h-3.5 w-3.5" />
              AfCFTA origin-readiness MVP
            </div>
            <h1 className="max-w-3xl text-4xl font-bold leading-[1.03] tracking-[-0.045em] text-[#123f35] sm:text-6xl">
              Know what your product needs before it reaches the border.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#50675f] sm:text-lg">
              Build an evidence checklist, map your inputs and generate an indicative origin-readiness report for an intra-African trade route.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="h-11 rounded-xl bg-[#123f35] px-5 text-white hover:bg-[#0d3028]">
                <a href="#assessment">Start an assessment <ArrowRight className="ml-2 h-4 w-4" /></a>
              </Button>
              <Button onClick={loadSample} variant="outline" className="h-11 rounded-xl border-[#16312b]/20 bg-white/40 px-5 hover:bg-white">
                Load sample case
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-[#123f35]/15 bg-[#123f35] p-6 text-white shadow-[0_24px_80px_rgba(18,63,53,.16)] sm:p-8">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[42px] border-[#d5bd62]/15" />
            <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-[#d8c774]">What this pilot does</p>
            <div className="relative mt-6 space-y-5">
              {[
                "Structures product and trade-route information",
                "Calculates an indicative African-input share",
                "Finds evidence gaps before official application",
                "Creates a printable readiness summary",
              ].map((item, index) => (
                <div key={item} className="flex gap-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#d8c774] text-xs font-black text-[#123f35]">{index + 1}</span>
                  <p className="pt-0.5 text-sm leading-6 text-white/85">{item}</p>
                </div>
              ))}
            </div>
            <div className="relative mt-7 border-t border-white/12 pt-5 text-xs leading-5 text-white/58">
              It does not determine legal eligibility or issue an AfCFTA Certificate of Origin.
            </div>
          </div>
        </div>
      </section>

      <section id="assessment" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="no-print mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a742b]">Guided assessment</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.035em] text-[#123f35]">Create your readiness file</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#61766f]">Your inputs stay in this browser session. No documents are uploaded or stored by this pilot.</p>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_390px]">
          <div className="no-print space-y-6">
            <section className="rounded-[24px] border border-[#16312b]/12 bg-[#fffdf8] p-5 shadow-[0_12px_50px_rgba(27,58,49,.06)] sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-[#16312b]/10 pb-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#123f35] text-sm font-bold text-white">1</span>
                <div>
                  <h3 className="font-bold">Trade route and product</h3>
                  <p className="text-xs text-[#6b7f78]">Tell us what is moving and where.</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="origin-country">Exporting country</Label>
                  <Select value={origin} onValueChange={(value) => { setOrigin(value); setAssessed(false); }}>
                    <SelectTrigger id="origin-country" className="h-11 w-full rounded-xl bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>{countries.map((country) => <SelectItem key={country} value={country}>{country}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination-country">Destination country</Label>
                  <Select value={destination} onValueChange={(value) => { setDestination(value); setAssessed(false); }}>
                    <SelectTrigger id="destination-country" className="h-11 w-full rounded-xl bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>{countries.map((country) => <SelectItem key={country} value={country}>{country}</SelectItem>)}</SelectContent>
                  </Select>
                  {origin === destination && <p className="text-xs font-medium text-[#a24333]">Choose two different countries for a cross-border route.</p>}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="product-name">Product name</Label>
                  <Input id="product-name" value={product} onChange={(event) => { setProduct(event.target.value); setAssessed(false); }} placeholder="e.g. Cocoa beans, cotton T-shirts or shea soap" className="h-11 rounded-xl bg-white" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="product-description">How is the product made?</Label>
                  <Textarea id="product-description" value={description} onChange={(event) => { setDescription(event.target.value); setAssessed(false); }} placeholder="Describe raw materials, processing steps and where production happens." className="min-h-28 rounded-xl bg-white" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="hs-code">HS code <span className="font-normal text-[#7a8b85]">(optional)</span></Label>
                  <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                    <Input id="hs-code" value={hsCode} onChange={(event) => { setHsCode(event.target.value.replace(/[^0-9.]/g, "")); setAssessed(false); }} placeholder="e.g. 1801" className="h-11 rounded-xl bg-white" />
                    <div className="rounded-xl border border-[#b79b3c]/25 bg-[#fff8da] px-4 py-3 text-xs leading-5 text-[#6d5b20]">
                      {suggestedHs ? <><strong>Candidate {suggestedHs.code}:</strong> {suggestedHs.name}. Confirm with a qualified professional.</> : "Describe the product to see a pilot classification candidate."}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[24px] border border-[#16312b]/12 bg-[#fffdf8] p-5 shadow-[0_12px_50px_rgba(27,58,49,.06)] sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-[#16312b]/10 pb-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#123f35] text-sm font-bold text-white">2</span>
                <div>
                  <h3 className="font-bold">Origin pathway and inputs</h3>
                  <p className="text-xs text-[#6b7f78]">Use the applicable official product-specific rule.</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
                <div className="space-y-2">
                  <Label htmlFor="origin-criterion">Working origin criterion</Label>
                  <Select value={criterion} onValueChange={(value) => { setCriterion(value as Criterion); setAssessed(false); }}>
                    <SelectTrigger id="origin-criterion" className="h-11 w-full rounded-xl bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(criterionLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="threshold">Working threshold (%)</Label>
                  <Input id="threshold" type="number" min="0" max="100" value={threshold} onChange={(event) => { setThreshold(Math.min(100, Math.max(0, Number(event.target.value)))); setAssessed(false); }} disabled={criterion !== "regional-value"} className="h-11 rounded-xl bg-white disabled:opacity-50" />
                </div>
              </div>

              <div className="mt-6 overflow-x-auto rounded-2xl border border-[#16312b]/10">
                <Table className="min-w-[650px]">
                  <TableHeader className="bg-[#edf0e9]">
                    <TableRow>
                      <TableHead>Material or input</TableHead>
                      <TableHead className="w-[170px]">Origin</TableHead>
                      <TableHead className="w-[150px]">Cost value</TableHead>
                      <TableHead className="w-[46px]"><span className="sr-only">Remove</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell><Input value={material.name} onChange={(event) => updateMaterial(material.id, { name: event.target.value })} placeholder="e.g. Cotton fabric" className="h-9 bg-white" /></TableCell>
                        <TableCell>
                          <Select value={material.origin} onValueChange={(value) => updateMaterial(material.id, { origin: value as "african" | "non-african" })}>
                            <SelectTrigger className="h-9 bg-white"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="african">African State</SelectItem><SelectItem value="non-african">Outside Africa</SelectItem></SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell><Input type="number" min="0" value={material.cost || ""} onChange={(event) => updateMaterial(material.id, { cost: Number(event.target.value) })} placeholder="0" className="h-9 bg-white" /></TableCell>
                        <TableCell>
                          <Button type="button" variant="ghost" size="icon" disabled={materials.length <= 1} onClick={() => setMaterials((current) => current.filter((item) => item.id !== material.id))} aria-label={`Remove ${material.name || "material"}`} className="h-8 w-8 text-[#8b4034]">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <Button type="button" variant="outline" size="sm" onClick={addMaterial} className="w-fit rounded-lg border-[#16312b]/20 bg-white"><Plus className="mr-2 h-4 w-4" />Add input</Button>
                <div className="text-sm text-[#60766e]">Indicative African-material share: <strong className="text-[#123f35]">{indicativeRegionalShare}%</strong></div>
              </div>
              <div className="mt-4 flex gap-2 rounded-xl bg-[#edf0e9] p-3 text-xs leading-5 text-[#61736d]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                This materials share is an early screening signal, not a legal regional-value-content calculation. Use the official product-specific formula.
              </div>
            </section>

            <section className="rounded-[24px] border border-[#16312b]/12 bg-[#fffdf8] p-5 shadow-[0_12px_50px_rgba(27,58,49,.06)] sm:p-7">
              <div className="mb-6 flex items-center gap-3 border-b border-[#16312b]/10 pb-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#123f35] text-sm font-bold text-white">3</span>
                <div>
                  <h3 className="font-bold">Evidence checklist</h3>
                  <p className="text-xs text-[#6b7f78]">Mark only documents you can currently produce.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {evidenceItems.map((item) => (
                  <label key={item.id} htmlFor={`evidence-${item.id}`} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#16312b]/10 bg-white p-4 transition hover:border-[#123f35]/25">
                    <Checkbox id={`evidence-${item.id}`} checked={checkedEvidence.includes(item.id)} onCheckedChange={(value) => toggleEvidence(item.id, value === true)} className="mt-0.5 border-[#597068] data-[state=checked]:border-[#123f35] data-[state=checked]:bg-[#123f35]" />
                    <span className="text-sm font-medium leading-5">{item.label}</span>
                  </label>
                ))}
              </div>
            </section>

            <Button onClick={() => setAssessed(true)} disabled={origin === destination || !product.trim()} className="h-13 w-full rounded-xl bg-[#c6a944] px-6 text-base font-bold text-[#173a31] hover:bg-[#d4bb62] disabled:opacity-50">
              Generate readiness assessment <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className={`report-card overflow-hidden rounded-[24px] border bg-[#123f35] text-white shadow-[0_20px_70px_rgba(18,63,53,.18)] ${assessed ? "border-[#d8c774]/50" : "border-[#123f35]"}`}>
              <div className="border-b border-white/10 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8c774]">Origin readiness report</p>
                    <h3 className="mt-2 text-xl font-bold">{product || "Your product"}</h3>
                    <p className="mt-1 text-xs text-white/55">{origin} <ArrowRight className="mx-1 inline h-3 w-3" /> {destination}</p>
                  </div>
                  <FileCheck2 className="h-7 w-7 text-[#d8c774]" />
                </div>
              </div>

              <div className="space-y-6 p-6">
                <div>
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-sm font-semibold">Readiness score</span>
                    <span className="text-3xl font-black tracking-[-0.04em] text-[#f3df83]">{readiness}<span className="text-sm font-semibold text-white/45">/100</span></span>
                  </div>
                  <Progress value={readiness} className="h-2 bg-white/12 [&>div]:bg-[#d8c774]" />
                  <p className="mt-2 text-xs leading-5 text-white/55">{readiness >= 80 ? "Strong evidence foundation. Seek expert verification." : readiness >= 55 ? "Promising, with evidence gaps to resolve." : "Early-stage file. Complete the core evidence first."}</p>
                </div>

                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[.06] p-3"><dt className="text-[10px] uppercase tracking-[.14em] text-white/45">HS candidate</dt><dd className="mt-1 text-sm font-bold">{selectedHs}</dd></div>
                  <div className="rounded-xl bg-white/[.06] p-3"><dt className="text-[10px] uppercase tracking-[.14em] text-white/45">Origin route</dt><dd className="mt-1 text-sm font-bold">{criterionLabels[criterion]}</dd></div>
                  <div className="rounded-xl bg-white/[.06] p-3"><dt className="text-[10px] uppercase tracking-[.14em] text-white/45">African inputs</dt><dd className="mt-1 text-sm font-bold">{indicativeRegionalShare}% indicative</dd></div>
                  <div className="rounded-xl bg-white/[.06] p-3"><dt className="text-[10px] uppercase tracking-[.14em] text-white/45">Evidence</dt><dd className="mt-1 text-sm font-bold">{checkedEvidence.length}/{evidenceItems.length} prepared</dd></div>
                </dl>

                {assessed ? (
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[.15em] text-[#d8c774]">Priority actions</p>
                    {gaps.length ? gaps.slice(0, 4).map((gap) => (
                      <div key={gap} className="flex gap-2 text-xs leading-5 text-white/75"><CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3df83]" />{gap}</div>
                    )) : <div className="flex gap-2 text-xs leading-5 text-white/75"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f3df83]" />Core pilot evidence is present. Proceed to professional verification.</div>}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/18 p-4 text-xs leading-5 text-white/55">Complete the assessment to generate priority actions.</div>
                )}

                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[.12em] text-white/38"><span>Reference</span><span>{reportId}</span></div>
                </div>

                <Button disabled={!assessed} onClick={() => window.print()} variant="outline" className="no-print h-11 w-full rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white disabled:opacity-40">
                  <Printer className="mr-2 h-4 w-4" />Print or save report
                </Button>
              </div>
            </div>

            <div className="no-print mt-4 rounded-2xl border border-[#8a742b]/20 bg-[#fff8dc] p-4 text-xs leading-5 text-[#6d5a1d]">
              <strong>Pilot safeguard:</strong> classifications, thresholds and origin outcomes require confirmation from official sources or a qualified trade professional.
            </div>
          </aside>
        </div>
      </section>

      <section className="no-print border-y border-[#16312b]/10 bg-[#e8ede6]">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 py-10 sm:px-8 md:grid-cols-3">
          {[
            ["01", "Explain", "Translate complex origin requirements into a structured MSME workflow."],
            ["02", "Prepare", "Organise product, input and evidence information before official application."],
            ["03", "Verify", "Keep expert and designated-authority confirmation in the final decision loop."],
          ].map(([number, title, body]) => (
            <article key={number} className="border-l border-[#123f35]/15 pl-5">
              <span className="text-xs font-black text-[#9a8332]">{number}</span>
              <h3 className="mt-3 text-lg font-bold text-[#123f35]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#61756e]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="no-print bg-[#0e322a] text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3"><LogoMark /><div><p className="text-sm font-bold">OriginReady Africa</p><p className="text-xs text-white/45">Pilot MVP · August 2026</p></div></div>
          <p className="max-w-xl text-xs leading-5 text-white/45">A readiness-support project for African MSMEs. It does not replace customs authorities, the AfCFTA e-Tariff Book or designated Certificate of Origin systems.</p>
        </div>
      </footer>
    </main>
  );
}
