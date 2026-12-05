/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function formatCurrency(amount: number, language: 'ur' | 'en' = 'ur'): string {
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat('en-PK').format(rounded);
  if (language === 'ur') {
    return `${formattedNumber} روپے`;
  }
  return `Rs. ${formattedNumber}`;
}

export function formatDate(dateString: string, language: 'ur' | 'en' = 'ur'): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(dateString: string, language: 'ur' | 'en' = 'ur'): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleString(language === 'ur' ? 'ur-PK' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Downloads a CSV file with UTF-8 BOM so Microsoft Excel renders Urdu and special characters correctly.
 */
export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]): void {
  const processCell = (cell: string | number | boolean) => {
    if (cell === null || cell === undefined) return '""';
    const cellStr = String(cell).replace(/"/g, '""');
    return `"${cellStr}"`;
  };

  const headerLine = headers.map(processCell).join(',');
  const rowLines = rows.map(row => row.map(processCell).join(','));
  const csvContent = '\uFEFF' + [headerLine, ...rowLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
