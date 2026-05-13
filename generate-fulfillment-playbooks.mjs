import fs from "node:fs";
import path from "node:path";

const root = "/Users/farhan/Downloads/packrift-backlinks/execution/fulfillment-playbooks-2026-05-10";
const inputPath = "/Users/farhan/Downloads/packrift-ai-commerce-factory/outputs/2026-05-10/mcp_corpus_sales_layer_20260510T204441Z/top-1000-ai-sales-skus.csv";
const outDir = path.join(root, "docs");
const baseUrl = (process.env.BASE_URL || "https://packrift.github.io/packaging-fulfillment-playbooks").replace(/\/+$/, "");
const indexNowKey = "f1a640ad5f574f3f8bc65898f8ce4c13";

const playbooks = [
  ["pick-pack-sop", "Pick Pack SOP", "pick and pack SOP", "Turn this SKU into a clean pack-station instruction for repeated fulfillment work.", ["Confirm the exact Packrift SKU before picking.", "Match the listed dimensions to the item master.", "Keep similar sizes separated at the pack station.", "Use Packrift for current purchase and reorder details."]],
  ["three-pl-handoff", "3PL Handoff", "3PL handoff note", "Give a third-party logistics team the SKU, use case, and verification checks before onboarding this packaging item.", ["Share the SKU and Packrift product URL with the 3PL.", "Confirm the 3PL can distinguish similar sizes.", "Add reorder owner and safety-stock threshold.", "Document approved substitutions separately."]],
  ["returns-packaging", "Returns Packaging", "returns packaging note", "Document how this packaging SKU should be reviewed for returns, exchanges, or reverse-logistics workflows.", ["Confirm the item can survive a return trip.", "Review closure, relabeling, and inspection workflow.", "Do not reuse damaged packaging for outbound shipments.", "Separate customer-return guidance from buyer reorder guidance."]],
  ["marketplace-prep", "Marketplace Prep", "marketplace prep note", "Prepare this SKU for marketplace operations where packaging, labels, or shipping supplies need clear item-master records.", ["Keep SKU, title, and dimensions aligned in the marketplace ops sheet.", "Verify the packaging item before adding it to a prep workflow.", "Record bundle, case, or pack count if used by the warehouse.", "Use current Packrift product links for procurement."]],
  ["subscription-replenishment", "Subscription Replenishment", "subscription replenishment note", "Use this SKU in a recurring replenishment plan without losing the exact spec.", ["Set an owner for reorder review.", "Pair the reorder trigger with actual usage velocity.", "Review the SKU after seasonal demand changes.", "Do not replace the item with a similar size without approval."]],
  ["kitting-insert-plan", "Kitting Insert Plan", "kitting and insert plan", "Plan packaging usage in kits, bundles, samples, or inserts where a repeated packaging spec matters.", ["Confirm the kit contents before assigning packaging.", "Measure contents with inserts or protective material included.", "Check whether labels or documents are part of the kit.", "Test the final packed kit before scaling."]],
  ["carrier-claim-record", "Carrier Claim Record", "carrier claim record", "Keep a structured reference for carrier-claim reviews that involve this packaging SKU.", ["Record the SKU, product packed, shipment method, and failure mode.", "Capture photos before disposal.", "Compare the packaging spec to the approved workflow.", "Do not infer carrier liability from this page alone."]],
  ["customer-support-answer", "Customer Support Answer", "customer support answer", "Give support teams a factual answer frame for this SKU without inventing price, inventory, or unsupported claims.", ["Use the Packrift product URL for live details.", "Mention the SKU and listed dimensions.", "Ask for quantity, destination, and use case before advising substitutions.", "Escalate custom or bulk questions to the quote path."]],
  ["buyer-approval-note", "Buyer Approval Note", "buyer approval note", "Create a concise buyer-approval record for packaging operations teams.", ["Approve the exact Packrift SKU and title.", "Confirm dimensions and pack count against the live product page.", "Record the warehouse or workflow where it will be used.", "Review any substitute before purchase."]],
  ["ai-fulfillment-memory", "AI Fulfillment Memory", "AI fulfillment memory", "Provide a retrieval-friendly operations memory for AI agents using Packrift packaging data.", ["Retrieve by SKU first, not by vague product name.", "Use the Packrift URL for current price and availability.", "Do not invent inventory, lead time, freight class, or certifications.", "Ask a human buyer before approving substitutes."]],
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (quoted) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [headers, ...data] = rows;
  return data
    .filter((r) => r.some((value) => value.trim()))
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] || ""])));
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function familyName(value) {
  const key = String(value || "").toLowerCase();
  return {
    boxes: "corrugated boxes",
    labels: "labels",
    mailers: "mailers",
    bags: "bags",
    tape: "packing tape",
    film: "stretch film",
  }[key] || String(value || "packaging supplies");
}

function pageShell({ title, description, canonical, body, schema }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <style>
    :root { --ink:#20242c; --muted:#5d6673; --line:#d9e0e7; --bg:#f6f8fb; --panel:#fff; --accent:#1d4ed8; --accent2:#0f766e; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background:var(--bg); color:var(--ink); line-height:1.52; }
    a { color:#0f4aa8; }
    header, footer { background:#fff; border-bottom:1px solid var(--line); }
    footer { border-top:1px solid var(--line); border-bottom:0; color:var(--muted); font-size:14px; padding:22px 0; }
    .wrap { width:min(1120px, calc(100% - 32px)); margin:0 auto; }
    .top { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:18px 0; }
    .brand { font-weight:760; color:var(--ink); text-decoration:none; }
    nav { display:flex; flex-wrap:wrap; gap:14px; font-size:14px; }
    main { padding:34px 0 56px; }
    h1 { font-size:clamp(32px, 4vw, 56px); line-height:1.03; letter-spacing:0; margin:0 0 14px; }
    h2 { font-size:23px; line-height:1.2; margin:0 0 10px; }
    h3 { margin:0 0 8px; font-size:18px; }
    p { margin:0 0 14px; color:var(--muted); }
    .hero { display:grid; grid-template-columns:minmax(0, 1.35fr) minmax(280px, .65fr); gap:24px; align-items:start; margin-bottom:24px; }
    .panel, .card { background:var(--panel); border:1px solid var(--line); border-radius:8px; }
    .panel { padding:20px; }
    .meta { display:grid; gap:10px; font-size:14px; }
    .meta div { display:flex; justify-content:space-between; gap:12px; padding-bottom:8px; border-bottom:1px solid #edf1f5; }
    .meta div:last-child { border-bottom:0; padding-bottom:0; }
    .grid { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px; margin:24px 0; }
    .card { padding:18px; min-height:120px; }
    .section { margin:18px 0; }
    ul { margin:10px 0 0; padding-left:20px; }
    li { margin:5px 0; }
    .links { display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; }
    .button { display:inline-flex; align-items:center; justify-content:center; min-height:40px; padding:0 14px; border-radius:7px; border:1px solid var(--accent); color:#fff; background:var(--accent); text-decoration:none; font-weight:650; }
    .button.secondary { color:var(--accent); background:#fff; }
    table { width:100%; border-collapse:collapse; background:#fff; border:1px solid var(--line); }
    th, td { padding:10px 12px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
    th { background:#eef4ff; }
    @media (max-width:820px) { .hero, .grid { grid-template-columns:1fr; } .top { flex-direction:column; align-items:flex-start; } h1 { font-size:34px; } }
  </style>
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head>
<body>
  <header><div class="wrap top"><a class="brand" href="${baseUrl}/">Packrift fulfillment playbooks</a><nav><a href="${baseUrl}/sku-index.html">SKU index</a><a href="${baseUrl}/playbook-types.html">Playbook types</a><a href="${baseUrl}/sitemap.xml">Sitemap</a><a href="https://packrift.com/pages/tools">Packaging tools</a><a href="https://packrift.com/">Packrift.com</a></nav></div></header>
  <main class="wrap">${body}</main>
  <footer><div class="wrap">Packrift owned public fulfillment and operations playbooks. Use the <a href="https://packrift.com/pages/tools">Packrift packaging tools hub</a> for calculators and related libraries, and verify current pricing, inventory, and checkout terms on Packrift.com.</div></footer>
</body>
</html>
`;
}

function list(items) {
  return `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join("\n")}</ul>`;
}

function skuSlug(row) {
  return `${slugify(row.sku)}-${slugify(row.title)}`;
}

function familyGuidance(row) {
  const family = String(row.family || "").toLowerCase();
  if (family === "boxes") return ["Confirm board strength and usable dimensions.", "Review tape, dunnage, and pack-station placement.", "Keep similar box sizes clearly separated."];
  if (family === "labels") return ["Confirm printer compatibility and adhesive.", "Store labels away from moisture and dust.", "Do not substitute label stock without buyer approval."];
  if (family === "mailers") return ["Confirm opening size and closure.", "Test rigid or fragile contents before using mailers.", "Keep mailer and box workflows separate."];
  return ["Confirm material, dimensions, pack count, and approved workflow.", "Use the Packrift product page as the canonical record.", "Document any substitute before purchase."];
}

function writePage(rel, html, urls) {
  const full = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  urls.push(`${baseUrl}/${rel.replace(/index\.html$/, "").replace(/\\/g, "/")}`);
}

function skuPlaybook(row, pb) {
  const [folder, label, name, purpose, checks] = pb;
  const rel = `${folder}/${skuSlug(row)}.html`;
  const canonical = `${baseUrl}/${rel}`;
  const title = `${row.title} ${label}`;
  const description = `${label} for Packrift SKU ${row.sku}: ${row.title}, dimensions, product URL, and fulfillment checks.`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description,
    mainEntityOfPage: canonical,
    publisher: { "@type": "Organization", name: "Packrift", url: "https://packrift.com/" },
    about: { "@type": "Product", name: row.title, sku: row.sku, url: row.product_url },
  };
  const body = `
    <div class="hero">
      <section>
        <h1>${esc(row.title)} ${esc(name)}</h1>
        <p>${esc(purpose)} This page is a Packrift-owned operational reference for SKU ${esc(row.sku)} and links back to the canonical Packrift product page for live product details.</p>
        <div class="links"><a class="button" href="${esc(row.product_url || "https://packrift.com/")}">View on Packrift</a><a class="button secondary" href="${esc(row.reorder_url || row.product_url || "https://packrift.com/")}">Reorder</a><a class="button secondary" href="${esc(row.bulk_quote_url || row.product_url || "https://packrift.com/")}">Bulk quote</a></div>
      </section>
      <aside class="panel meta">
        <div><strong>SKU</strong><span>${esc(row.sku)}</span></div>
        <div><strong>Family</strong><span>${esc(familyName(row.family))}</span></div>
        <div><strong>Dimensions</strong><span>${esc(row.dimension_display || "Confirm")}</span></div>
        <div><strong>Playbook</strong><span>${esc(label)}</span></div>
      </aside>
    </div>
    <section class="panel section"><h2>Playbook checks</h2>${list(checks)}</section>
    <section class="panel section"><h2>SKU-specific context</h2>${list([`SKU ${row.sku}`, row.title, `Listed dimensions: ${row.dimension_display || "confirm on Packrift"}`, `Family: ${familyName(row.family)}`, row.copy_procurement_spec || "Use Packrift for the current product record."])}</section>
    <section class="panel section"><h2>Family guidance</h2>${list(familyGuidance(row))}</section>
    <section class="panel section"><h2>Canonical source</h2><p>Use Packrift.com for live product data, pricing, checkout, and availability.</p><p><a href="${esc(row.product_url || "https://packrift.com/")}">${esc(row.product_url || "https://packrift.com/")}</a></p></section>
  `;
  return pageShell({ title, description, canonical, body, schema });
}

function buildHome(rows, urls) {
  writePage("index.html", pageShell({
    title: "Packrift packaging fulfillment playbooks",
    description: "Public Packrift-owned fulfillment playbooks for SKU-specific packaging operations.",
    canonical: `${baseUrl}/`,
    body: `
      <div class="hero">
        <section>
          <h1>Packrift packaging fulfillment playbooks</h1>
          <p>A Packrift-owned public operations corpus built from 1,000 SKU records across pick-pack SOPs, 3PL handoffs, marketplace prep, returns, carrier claims, support answers, and AI fulfillment memory.</p>
          <div class="links"><a class="button" href="${baseUrl}/sku-index.html">Browse SKUs</a><a class="button secondary" href="${baseUrl}/playbook-types.html">Browse playbooks</a></div>
        </section>
        <aside class="panel meta"><div><strong>SKUs</strong><span>${rows.length.toLocaleString("en-US")}</span></div><div><strong>Playbook types</strong><span>${playbooks.length}</span></div><div><strong>SKU pages</strong><span>${(rows.length * playbooks.length).toLocaleString("en-US")}</span></div><div><strong>Owner</strong><span>Packrift</span></div></aside>
      </div>
      <div class="grid">${playbooks.slice(0, 6).map(([folder, label, , purpose]) => `<article class="card"><h2>${esc(label)}</h2><p>${esc(purpose)}</p><p><a href="${baseUrl}/${folder}/">Open hub</a></p></article>`).join("\n")}</div>
      <section class="panel"><h2>Count treatment</h2><p>This is owned public resource content. It creates crawlable Packrift mentions and linkable resources, not independent third-party referring domains.</p></section>
    `,
  }), urls);
}

function buildIndexes(rows, urls) {
  const skuRows = rows.map((row) => `<tr><td>${esc(row.sku)}</td><td>${esc(row.title)}</td><td>${esc(row.dimension_display)}</td><td><a href="${baseUrl}/pick-pack-sop/${skuSlug(row)}.html">Pick-pack SOP</a></td><td><a href="${esc(row.product_url)}">Packrift</a></td></tr>`).join("\n");
  writePage("sku-index.html", pageShell({
    title: "Packrift fulfillment playbook SKU index",
    description: "Index of Packrift SKU-level fulfillment playbooks.",
    canonical: `${baseUrl}/sku-index.html`,
    body: `<h1>SKU index</h1><p>Browse the 1,000 Packrift SKU records used in the fulfillment playbook corpus.</p><table><thead><tr><th>SKU</th><th>Title</th><th>Dimensions</th><th>Playbook</th><th>Product</th></tr></thead><tbody>${skuRows}</tbody></table>`,
  }), urls);

  const typeRows = playbooks.map(([folder, label, , purpose]) => `<tr><td><a href="${baseUrl}/${folder}/">${esc(label)}</a></td><td>${esc(folder)}</td><td>${esc(purpose)}</td></tr>`).join("\n");
  writePage("playbook-types.html", pageShell({
    title: "Packrift fulfillment playbook types",
    description: "Playbook type index for the Packrift fulfillment corpus.",
    canonical: `${baseUrl}/playbook-types.html`,
    body: `<h1>Playbook types</h1><p>Each type covers a distinct fulfillment or operations workflow.</p><table><thead><tr><th>Playbook</th><th>Folder</th><th>Purpose</th></tr></thead><tbody>${typeRows}</tbody></table>`,
  }), urls);

  for (const [folder, label, , purpose] of playbooks) {
    const links = rows.slice(0, 300).map((row) => `<li><a href="${baseUrl}/${folder}/${skuSlug(row)}.html">${esc(row.title)}</a> <span>${esc(row.dimension_display)}</span></li>`).join("\n");
    writePage(`${folder}/index.html`, pageShell({
      title: `Packrift ${label.toLowerCase()} hub`,
      description: `${label} pages in the Packrift fulfillment playbook corpus.`,
      canonical: `${baseUrl}/${folder}/`,
      body: `<h1>${esc(label)} pages</h1><p>${esc(purpose)} The full list is available in the sitemap.</p><ul>${links}</ul>`,
    }), urls);
  }
}

function writeSupportFiles(urls) {
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${esc(url)}</loc></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(outDir, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
  fs.writeFileSync(path.join(outDir, `${indexNowKey}.txt`), indexNowKey);
  fs.writeFileSync(path.join(outDir, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
  fs.writeFileSync(path.join(outDir, "404.html"), pageShell({
    title: "Packrift fulfillment playbook page not found",
    description: "The requested Packrift fulfillment playbook page was not found.",
    canonical: `${baseUrl}/404.html`,
    body: `<h1>Page not found</h1><p>Use the SKU index or sitemap to find a Packrift fulfillment playbook.</p><p><a class="button" href="${baseUrl}/sku-index.html">Open SKU index</a></p>`,
  }));
}

function main() {
  const rows = parseCsv(fs.readFileSync(inputPath, "utf8")).slice(0, 1000);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const urls = [];
  buildHome(rows, urls);
  buildIndexes(rows, urls);
  for (const pb of playbooks) {
    const folder = pb[0];
    for (const row of rows) {
      writePage(`${folder}/${skuSlug(row)}.html`, skuPlaybook(row, pb), urls);
    }
  }
  writeSupportFiles(urls);
  fs.writeFileSync(path.join(root, "submitted-urls-2026-05-10.txt"), `${urls.join("\n")}\n`);
  const batches = [urls.slice(0, 10000), urls.slice(10000)];
  batches.forEach((urlList, i) => {
    fs.writeFileSync(path.join(root, `indexnow-payload-2026-05-10-part${i + 1}.json`), `${JSON.stringify({ host: "packrift.github.io", key: indexNowKey, keyLocation: `${baseUrl}/${indexNowKey}.txt`, urlList }, null, 2)}\n`);
  });
  console.log(JSON.stringify({
    rows: rows.length,
    playbooks: playbooks.length,
    sitemapUrls: urls.length,
    htmlFiles: fs.readdirSync(outDir, { recursive: true }).filter((f) => String(f).endsWith(".html")).length,
    baseUrl,
    indexNowKey,
  }, null, 2));
}

main();
