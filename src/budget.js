function parseAmount(value) {
  const plain = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value);
  if (plain) return Number(plain[1] + (plain[2] ? '.' + plain[2] : ''));
  const grouped = /^(\d{1,3}([., ])\d{3}(?:\2\d{3})*)(?:([.,])(\d{1,2}))?$/.exec(value);
  if (!grouped || grouped[2] === grouped[3]) return NaN;
  const integer = grouped[1].replaceAll(grouped[2], '');
  return Number(integer + (grouped[4] ? '.' + grouped[4] : ''));
}

export function isValidBudget(value) {
  const text = value.trim().replace(/[\u00a0\u202f]/g, ' ');
  if (!text) return true;
  const amounts = text.split(/\s*[-–—]\s*|\s+(?:a|to)\s+/i).map(parseAmount);
  return (
    amounts.length <= 2 &&
    amounts.every((amount) => Number.isFinite(amount) && amount > 0) &&
    (amounts.length === 1 || amounts[0] <= amounts[1])
  );
}
