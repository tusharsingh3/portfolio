export function computeCardSpan(idx, total, isUnfiltered) {
  if (!isUnfiltered) {
    if (total % 2 === 1 && idx === total - 1) return "md:col-span-12";
    return "md:col-span-6";
  }

  // Row 1: hero asymmetric split (7 + 5 = 12)
  if (total >= 2) {
    if (idx === 0) return "md:col-span-7";
    if (idx === 1) return "md:col-span-5";
  } else {
    return "md:col-span-12";
  }

  // Remaining items after row 1, always summing cleanly to 12 per row
  const restIdx = idx - 2;
  const restTotal = total - 2;
  const fullThreeRows = Math.floor(restTotal / 3) * 3;
  const remainder = restTotal - fullThreeRows;

  // If remainder is 1, turn the last 4 items into two balanced 6+6 rows instead of a lonely 12
  if (remainder === 1 && restTotal >= 4 && restIdx >= restTotal - 4) {
    return "md:col-span-6";
  }

  if (restIdx < fullThreeRows) {
    return "md:col-span-4";
  }

  if (remainder === 2) return "md:col-span-6";
  return "md:col-span-12";
}
