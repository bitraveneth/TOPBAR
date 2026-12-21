/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */

const GENERIC_ICONS = ['puffs', 'port', 'battery', 'display', 'coil', 'airflow', 'coil', 'port']

export function seriesKeySpecCards(slug) {
  if (slug === 'topbar-40000-puffs') {
    return [
      { label: 'Puffs', value: 'Up to 40000', icon: 'puffs' },
      { label: 'Charging Port', value: 'Type-C', icon: 'port' },
      { label: 'Battery Capacity', value: '500 mAh', icon: 'battery' },
      { label: 'Display', value: 'Battery + E-liquid', icon: 'display' },
      { label: 'Coil', value: '1.0Ω Mesh', icon: 'coil' },
      { label: 'Airflow', value: 'Smooth Draw', icon: 'airflow' },
      { label: 'Nicotine Strength', value: '50 mg/mL', icon: 'coil' },
      { label: 'Input', value: '5V DC, 1A', icon: 'port' },
    ]
  }
  if (slug === 'topbar-8000-puffs') {
    return [
      { label: 'Puffs', value: 'Up to 8000', icon: 'puffs' },
      { label: 'Charging Port', value: 'Type-C', icon: 'port' },
      { label: 'Battery', value: 'Rechargeable', icon: 'battery' },
      { label: 'Display', value: 'Digital Screen', icon: 'display' },
      { label: 'Coil', value: '1.0Ω Mesh', icon: 'coil' },
      { label: 'Airflow', value: 'Smooth Draw', icon: 'airflow' },
      { label: 'Nicotine Strength', value: '50 mg/mL', icon: 'coil' },
      { label: 'Input', value: '5V DC, 1A', icon: 'port' },
    ]
  }
  if (slug === 'topbar-50000-puffs' || slug === 'topbar-60000-puffs') {
    const puffs = slug === 'topbar-50000-puffs' ? '50000' : '60000'
    return [
      { label: 'Puffs', value: `Up to ${puffs}`, icon: 'puffs' },
      { label: 'Charging Port', value: 'Type-C', icon: 'port' },
      { label: 'Battery', value: 'Rechargeable', icon: 'battery' },
      { label: 'Display', value: 'Digital Screen', icon: 'display' },
      { label: 'Coil', value: 'Mesh Coil', icon: 'coil' },
      { label: 'Airflow', value: 'Smooth Draw', icon: 'airflow' },
      { label: 'Nicotine Strength', value: '50 mg/mL', icon: 'coil' },
      { label: 'Input', value: '5V DC, 1A', icon: 'port' },
    ]
  }
  return []
}

export function seriesKeySpecHero(slug, fallback) {
  if (slug === 'topbar-40000-puffs') return '/images/products/topbar-40000-key-specs.webp'
  if (slug === 'topbar-8000-puffs') return '/images/products/topbar-8000-key-specs.png'
  return fallback
}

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

export const FEATURE_ICON_OPTIONS = [
  { id: 'puffs', label: 'Puffs' },
  { id: 'port', label: 'Charging' },
  { id: 'battery', label: 'Battery' },
  { id: 'display', label: 'Display' },
  { id: 'coil', label: 'Coil' },
  { id: 'airflow', label: 'Airflow' },
]

export function dummyPodFeatureCards() {
  return [
    { label: 'Pod', value: 'Refillable pod', icon: 'puffs' },
    { label: 'Charging', value: 'Type-C', icon: 'port' },
    { label: 'Battery', value: 'Rechargeable', icon: 'battery' },
    { label: 'Display', value: 'LED indicator', icon: 'display' },
    { label: 'Coil', value: 'Mesh coil', icon: 'coil' },
    { label: 'Draw', value: 'MTL airflow', icon: 'airflow' },
    { label: 'Capacity', value: '2 mL', icon: 'puffs' },
    { label: 'Output', value: '5V DC, 1A', icon: 'port' },
  ]
}

export function productFeatureCards(product) {
  const custom = (product?.featureCards || [])
    .map((item) => ({
      label: String(item?.label || '').trim(),
      value: String(item?.value || item?.title || '').trim(),
      icon: FEATURE_ICON_OPTIONS.some((option) => option.id === item?.icon) ? item.icon : 'puffs',
    }))
    .filter((item) => item.label || item.value)
  if (custom.length) return custom
  return dummyPodFeatureCards()
}

export function featureBentoCards(tiles) {
  return (tiles || []).slice(1).map((tile) => ({
    title: tile.title,
    label: tile.title,
    value: tile.title,
    image: tile.image,
  }))
}