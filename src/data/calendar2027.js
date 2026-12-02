import { parseCsv, publishedScheduleCsvUrl } from './scheduleCsv.js'
import { scheduleFields } from './scheduleFields.js'

export const publishedCalendar2027 = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSZcdSBgQCEcIUn6bcfRcP70TmA-hkr-NTppnhGIkkF-K0vMUpQGKhJIqOZFeu8Eyr19P8kOyvHViZo/pubhtml'
const fieldsWorkbook2027 = '1bwYUTsvf4nz7kKdxWzUSVb_CGr-a7jy2ONCkIdXuFAs'
const operationsTab = '1777020267'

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
  const response = await fetch(publishedScheduleCsvUrl(publishedCalendar2027, gid, range), {
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  })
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

async function loadOperations() {
  const url = new URL(`https://docs.google.com/spreadsheets/d/${fieldsWorkbook2027}/gviz/tq`)
  // Read only the saved game, field, call time and start flag, independently of the sheet filters.
  url.search = new URLSearchParams({
    gid: operationsTab,
    range: 'AD6:AG',
    headers: '1',
    tqx: 'out:csv',
  })
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) })
  if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) {
    throw new Error('Could not read the public game status feed')
  }

  const [headers, ...rows] = parseCsv(await response.text())
  if (headers?.join('|') !== 'N.º Jogo|Campo atribuído|Hora|A decorrer') {
    throw new Error('Unexpected game status feed headers')
  }

  const operations = new Map()
  for (const [game, field, callTime, inProgress] of rows) {
    if (game && fieldNames.has(field) && callTime) {
      operations.set(game, { field, status: inProgress === 'TRUE' ? 'inProgress' : 'called' })
    }
  }

  return operations
}

export function applyMatchStatuses(matches, operations) {
  const games = matches.map((match) => {
    const operation = operations?.get(match.number)
    return {
      ...match,
      field: operation?.field ?? match.field,
      status: match.resultA && match.resultB ? 'finished' : operation?.status,
    }
  })

  if (!operations) return games

  const nextByField = new Map()
  for (const game of games) {
    const day = Number(game.day)
    if (game.status || !game.number || !Number.isInteger(day) || day < 1 || day > 31 ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(game.time)) continue
    const next = nextByField.get(game.field)
    if (!next || day < Number(next.day) || (day === Number(next.day) && game.time < next.time)) {
      nextByField.set(game.field, game)
    }
  }

  for (const game of nextByField.values()) game.status = 'next'
  return games
}

export function createCalendar2027() {
  async function loadMatches() {
    const [matches, operations] = await Promise.all([
      Promise.all(matchRanges.map(loadPublishedMatches)),
      loadOperations().catch(() => undefined),
    ])
    return {
      matches: applyMatchStatuses(matches.flat(), operations),
      statusUnavailable: !operations,
    }
  }

  return { publishedCalendarUrl: publishedCalendar2027, loadMatches }
}
