export function formatAgePt(value) {
  const n = Number(value);
  if (!isFinite(n)) return '-';
  if (n < 1) {
    const months = Math.max(0, Math.round(n * 10));
    const label = months === 1 ? 'mês' : 'meses';
    return `${months} ${label}`;
  }
  const isInt = Number.isInteger(n);
  const years = isInt ? n : Number(n.toFixed(1));
  const label = years === 1 ? 'ano' : 'anos';
  return `${String(years).replace('.', ',')} ${label}`;
}

export function formatUnitsPt(qtd) {
  const n = Number(qtd);
  const label = n === 1 ? 'unidade' : 'unidades';
  return `${n} ${label}`;
}

