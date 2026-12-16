const quoted = (cell) => `"${cell.replaceAll('"', '""')}"`;

function cellText(value, quote) {
  const cell = String(value);
  if (quote === 'never') return cell;
  return /[",\n]/.test(cell) ? quoted(cell) : cell;
}

export function toCsv(header, rows, { quote = 'auto' } = {}) {
  return [header, ...rows].map((row) => row.map((value) => cellText(value, quote)).join(',')).join('\n');
}
