import { parseCsv, publishedScheduleCsvUrl } from './scheduleCsv.js'
import { scheduleFields } from './scheduleFields.js'

export const publishedCalendar2027 = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSZcdSBgQCEcIUn6bcfRcP70TmA-hkr-NTppnhGIkkF-K0vMUpQGKhJIqOZFeu8Eyr19P8kOyvHViZo/pubhtml'

// Group-stage sheets contain four game tables, starting in columns A, K, U and AE.
const groupColumns = [0, 10, 20, 30]
const matchRanges = [
  { gid: 2067354137, range: 'A8:AM78', columns: groupColumns },
  { gid: 1057529267, range: 'A8:AM78', columns: groupColumns },
  { gid: 381487257, range: 'A8:AM74', columns: groupColumns },
  { gid: 1992541591, range: 'K4:S71', columns: [0] },
  { gid: 109933911, range: 'K4:S71', columns: [0] },
  { gid: 108382013, range: 'K4:S71', columns: [0] },
  { gid: 1027930941, range: 'K4:S116', columns: [0] },
  { gid: 1652358830, range: 'K4:S116', columns: [0] },
  { gid: 299876945, range: 'K4:S71', columns: [0] },
  { gid: 609455942, range: 'A11:I44', columns: [0] },
  { gid: 1946814567, range: 'A11:I44', columns: [0] },
]

const fieldNames = new Set(scheduleFields.map(({ name }) => name))

async function loadPublishedMatches({ gid, range, columns }) {
  const response = await fetch(publishedScheduleCsvUrl(publishedCalendar2027, gid, range))
  if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) {
    throw new Error(`Could not read published matches for tab ${gid}`)
  }

  const matches = []
  const rows = parseCsv(await response.text())
  for (const [rowIndex, row] of rows.entries()) {
    for (const column of columns) {
      const [number = '', day = '', scheduledTime = '', court = '', teamA = '', scoreA = '', , scoreB = '', teamB = ''] = row.slice(column, column + 9)
      const field = court.trim()
      if (!fieldNames.has(field)) continue

      const clock = scheduledTime.trim()
      const time = clock.match(/^(\d{1,2}):(\d{2})/)
      matches.push({
        key: `${gid}:${rowIndex}:${column}`,
        number: number.trim(),
        day: day.trim(),
        time: time ? `${time[1].padStart(2, '0')}:${time[2]}` : clock,
        field,
        teamA,
        resultA: scoreA.trim(),
        resultB: scoreB.trim(),
        teamB,
      })
    }
  }
  return matches
}

export function createCalendar2027() {
  let matchesRequest

  function loadMatches() {
    matchesRequest ??= Promise.all(matchRanges.map(loadPublishedMatches))
      .then((matches) => matches.flat())
      .catch((error) => {
        matchesRequest = undefined
        throw error
      })
    return matchesRequest
  }

  return { publishedCalendarUrl: publishedCalendar2027, loadMatches }
}
