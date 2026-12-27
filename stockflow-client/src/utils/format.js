export const money = (value) =>
  `$${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const shortDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-CA") : "—";
