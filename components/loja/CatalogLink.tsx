"use client";
import type { AnchorHTMLAttributes, MouseEvent } from "react";

// Troca o filtro pela URL sem recarregar. Continua sendo link de verdade: abre
// em outra aba, dá para copiar e o botão voltar funciona.
export function CatalogLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.pushState(null, "", href);
  }
  return <a href={href} onClick={onClick} {...rest} />;
}
