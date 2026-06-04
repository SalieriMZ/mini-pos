/** Format integer CLP amount as "$1.490" */
export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
  }).format(amount);
}

/** Format ISO-ish SQLite datetime for display */
export function formatDate(dateStr: string): string {
  return new Date(dateStr.replace(' ', 'T') + 'Z').toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Santiago',
  });
}
