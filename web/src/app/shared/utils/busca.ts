/** Tira acentos e maiúsculas: "Elétrica" e "eletrica" viram a mesma coisa. */
export function normalizarBusca(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** O termo aparece em algum dos textos, sem diferenciar acento nem maiúscula. Termo vazio combina com tudo. */
export function combinaComBusca(termo: string, ...textos: string[]): boolean {
  const procurado = normalizarBusca(termo);
  return textos.some(texto => normalizarBusca(texto).includes(procurado));
}
