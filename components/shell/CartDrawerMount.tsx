"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useCart } from "@/lib/cart/store";

const CartDrawer = dynamic(() => import("./CartDrawer").then((m) => m.CartDrawer), { ssr: false });

// A sacola só baixa quando alguém abre. Depois fica montada, para animar a saída.
export function CartDrawerMount() {
  const isOpen = useCart((s) => s.isDrawerOpen);
  const [used, setUsed] = useState(false);
  if (isOpen && !used) setUsed(true);
  return used ? <CartDrawer /> : null;
}
