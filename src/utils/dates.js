const toUTC = (iso) => Date.parse(`${iso}T00:00:00Z`)

export const addDays = (iso, days) => new Date(toUTC(iso) + days * 86400000).toISOString().slice(0, 10)

export const daysBetween = (from, to) => Math.round((toUTC(to) - toUTC(from)) / 86400000)
