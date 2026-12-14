import { company } from "@/lib/company";

export function BusinessContact({ className = "" }: { className?: string }) {
  return <div className={`space-y-2 text-sm leading-6 ${className}`}>
    <p>{company.brandName}</p>
    <p>{company.location}</p>
    {company.email && <p><a className="underline underline-offset-4" href={`mailto:${company.email}`}>{company.email}</a></p>}
    <p>WhatsApp: <a className="underline underline-offset-4" href={company.whatsappUrl} target="_blank" rel="noopener noreferrer">{company.whatsapp}</a></p>
  </div>;
}
