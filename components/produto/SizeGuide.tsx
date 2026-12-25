"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useDialog } from "@/lib/utils/use-dialog";
import type { SizeTable } from "@/lib/shopify/types";

// Medidas publicadas pela loja oficial para esta peça.
export function SizeGuide({ table, selected }: { table: SizeTable; selected?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        data-cursor="Tabela de medidas"
        className="-my-2 py-2 text-[10px] uppercase tracking-[0.3em] underline-offset-4 hover:underline"
        style={{ color: "var(--muted)" }}
      >
        Tabela de medidas
      </button>
      <AnimatePresence>
        {open && <Panel key="medidas" table={table} selected={selected} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function Panel({ table, selected, onClose }: { table: SizeTable; selected?: string; onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div aria-hidden className="absolute inset-0" style={{ background: "var(--overlay)" }} onClick={onClose} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Tabela de medidas"
        tabIndex={-1}
        className="relative max-h-full w-full max-w-lg overflow-y-auto p-6 outline-none"
        style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--fg)" }}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.7, 0, 0.3, 1] }}
      >
        <header className="mb-6 flex items-baseline justify-between gap-4">
          <h3 className="font-display uppercase leading-[0.9]" style={{ fontSize: "1.6rem", letterSpacing: "-0.02em" }}>
            Tabela de medidas
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 px-2 py-2 text-[10px] uppercase tracking-[0.3em] hover:text-accent"
          >
            Fechar
          </button>
        </header>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.25em]" style={{ color: "var(--muted)" }}>
              <th scope="col" className="py-2 text-left">Tamanho</th>
              {table.measures.map((m) => (
                <th key={m} scope="col" className="py-2 pl-2 text-right">{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={row.size}
                style={{
                  borderTop: "1px solid var(--border)",
                  background: row.size === selected ? "color-mix(in srgb, var(--fg) 10%, transparent)" : undefined,
                }}
              >
                <th scope="row" className="py-3 pl-2 text-left font-display text-lg font-normal">{row.size}</th>
                {row.values.map((value, i) => (
                  <td key={table.measures[i]} className="py-3 pr-2 text-right tabular-nums">{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-xs leading-relaxed text-muted">
          Medidas desta peça em centímetros, com variação de até 2 cm.
        </p>
      </motion.div>
    </motion.div>
  );
}
