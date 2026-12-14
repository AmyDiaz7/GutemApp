// Establece un formateador de moneda para el peso colombiano (COP)
export const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
});

// Establece un formateador de número para el formato colombiano
export const numberFormatter = new Intl.NumberFormat("es-CO");

// Exporta la función para formatear un número como moneda en pesos colombianos
export function formatCOP(amount: number) {
  return copFormatter.format(amount);
}

// Exporta la función para formatear un número en el formato colombiano
export function formatNumber(amount: number) {
  return numberFormatter.format(amount);
}
