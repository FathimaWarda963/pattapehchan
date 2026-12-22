function evidenceValues(t, entry) {
  const values = { ...entry }
  delete values.key
  if (Array.isArray(values.sides)) {
    values.sides = values.sides.map((side) => t('record.' + side)).join(', ')
  }
  for (const field of ['year', 'lender', 'recorded', 'current', 'previous', 'next']) {
    if (field in values && values[field] == null) {
      values[field] = field === 'year' ? t('product.unknownYear') : t('product.missingValue')
    }
  }
  return values
}

export function evidenceText(t, entry) {
  return t('product.evidence.' + entry.key, evidenceValues(t, entry))
}
