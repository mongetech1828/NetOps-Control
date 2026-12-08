export function crearFechaLocal(fecha) {
  const fechaISO = fecha instanceof Date
    ? `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`
    : String(fecha || "").slice(0, 10);
  const [anio, mes, dia] = fechaISO.split("-").map(Number);

  if (!anio || !mes || !dia) return null;

  const resultado = new Date(anio, mes - 1, dia);
  if (
    resultado.getFullYear() !== anio ||
    resultado.getMonth() !== mes - 1 ||
    resultado.getDate() !== dia
  ) {
    return null;
  }

  return resultado;
}

export function diasRestantes(fecha, hoy = new Date()) {
  const fechaObjetivo = crearFechaLocal(fecha);
  if (!fechaObjetivo) return null;

  const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round(
    (fechaObjetivo - fechaHoy) / (1000 * 60 * 60 * 24)
  );
}
