const items = [
  ["Minimum order quantity", "Minimum order quantities are confirmed for each product and packaging project."],
  ["Samples and fees", "Ask about sample availability and any applicable sample or shipping charges for your project."],
  ["Sample timing", "Sample timing depends on the requirements and will be confirmed after review."],
  ["Production timing", "Production and delivery timing are confirmed for the agreed specifications and quantities."],
  ["Quotations", "Share your requirements and target quantity so we can discuss a project-specific quotation."],
  ["Customization", "Product and packaging customization options are subject to project and supplier review."],
  ["Compliance documents", "Tell us your target market and document requirements; availability must be confirmed for the proposed project."]
];
export function ProjectTerms() {
  return <section className="py-[var(--space-section)]"><div className="mx-auto max-w-[var(--container-wide)] px-[var(--page-gutter)]"><p className="text-xs tracking-[.16em] text-slate">WORKING TOGETHER</p><h2 className="mt-4 font-display text-4xl">Project details, confirmed together.</h2><dl className="mt-8 grid gap-x-10 sm:grid-cols-2">{items.map(([title, text]) => <div className="border-t border-line py-5" key={title}><dt className="font-display text-2xl">{title}</dt><dd className="mt-2 text-sm leading-7 text-slate">{text}</dd></div>)}</dl></div></section>;
}
