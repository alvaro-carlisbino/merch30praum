// Freio por visitante para os formulários públicos. A contagem vive na memória
// de cada instância: segura robô insistente, mas não substitui uma regra no
// firewall da Vercel em caso de ataque distribuído.
const MAX_KEYS = 5_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function allowRequest(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const current = hits.get(key);
  if (current && current.resetAt > now) {
    current.count += 1;
    return current.count <= max;
  }
  if (hits.size >= MAX_KEYS) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    // Tudo ainda válido: tira o mais antigo para a memória não crescer sem fim.
    if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value!);
  }
  hits.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}
