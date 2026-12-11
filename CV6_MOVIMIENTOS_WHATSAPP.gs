/**
 * 4SP · complemento CV6 · movimientos cuadro para convocatoria WhatsApp
 * Solo lectura. Instalar en el MISMO proyecto Apps Script donde están CV6_LOGIN y CV6_LEER.
 * No modifica rutas, sesiones, parejas, convocatorias ni datos de Sheets.
 */
function CV6_MOVIMIENTOS_WHATSAPP(token) {
  // Reutiliza exactamente la validación privada de la convocatoria existente.
  const sesion = CV6_LEER(token);
  if (!sesion || !sesion.target) throw new Error('Sesión de convocatoria no válida.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = ss.getSheetByName('MOVIMIENTOS CUADRO');
  if (!hoja) throw new Error('No existe la pestaña MOVIMIENTOS CUADRO.');
  const target = String(sesion.target).trim();
  const filas = hoja.getLastRow() >= 2
    ? hoja.getRange(2, 1, hoja.getLastRow() - 1, 5).getDisplayValues()
    : [];
  const movimientos = filas.filter(f => String(f[0]).trim() === target).map(f => ({
    id: String(f[1] || '').trim(),
    movimiento: String(f[2] || '').trim().toUpperCase(),
    motivo: String(f[3] || '').trim(),
    fechaRegistro: String(f[4] || '').trim()
  })).filter(f => f.id && f.movimiento);
  return {ok:true, target:target, movimientos:movimientos, fuente:'Google Sheets · MOVIMIENTOS CUADRO'};
}
