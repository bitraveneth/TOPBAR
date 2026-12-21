/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */

const GENERIC_ICONS = ['puffs', 'port', 'battery', 'display', 'coil', 'airflow', 'coil', 'port']

export function genericKeySpecCards(specs) {
  return (specs || [])
    .map((line) => String(line || '').trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((value, index) => ({
      label: `Feature ${index + 1}`,
      value,
      icon: GENERIC_ICONS[index % GENERIC_ICONS.length],
    }))
}