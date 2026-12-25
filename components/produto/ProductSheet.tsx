import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import type { ProductDetails } from "@/lib/shopify/types";

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t" style={{ borderColor: "var(--border)" }}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden size={16} className="text-muted transition-transform group-open:rotate-45" />
      </summary>
      <div className="pb-5 text-xs leading-relaxed text-muted">{children}</div>
    </details>
  );
}

// Material e cuidados como a loja oficial publica.
export function ProductSheet({ details }: { details: ProductDetails }) {
  if (!details.about.length && !details.care) return null;
  return (
    <div className="mt-6 border-b" style={{ borderColor: "var(--border)" }}>
      {details.about.length > 0 && (
        <Fold title="Sobre a peça">
          <ul className="space-y-1.5">
            {details.about.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Fold>
      )}
      {details.care && <Fold title="Como lavar">{details.care}</Fold>}
    </div>
  );
}
