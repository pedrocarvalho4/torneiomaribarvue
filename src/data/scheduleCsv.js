export function publishedScheduleCsvUrl(publishedCalendarUrl, gid, range) {
  const url = new URL('pub', publishedCalendarUrl)
  url.search = new URLSearchParams({ gid, range, single: 'true', output: 'csv' })
  return url.href
}

export function parseCsv(csvText) {
  const rows = []
  let currentRow = []
  let currentCell = ''
  let insideQuotes = false

  for (let index = 0; index < csvText.length; index += 1) {
    const currentCharacter = csvText[index]
    const nextCharacter = csvText[index + 1]

    if (currentCharacter === '"') {
      if (insideQuotes && nextCharacter === '"') {
        currentCell += '"'
        index += 1
      } else {
        insideQuotes = !insideQuotes
      }

      continue
    }

    if (currentCharacter === ',' && !insideQuotes) {
      currentRow.push(currentCell)
      currentCell = ''
      continue
    }

    if (
      (currentCharacter === '\n' || currentCharacter === '\r') &&
      !insideQuotes
    ) {
      if (currentCharacter === '\r' && nextCharacter === '\n') {
        index += 1
      }

      currentRow.push(currentCell)

      if (currentRow.some(cell => cell.trim() !== '')) {
        rows.push(currentRow)
      }

      currentRow = []
      currentCell = ''
      continue
    }

    currentCell += currentCharacter
  }

  if (currentCell !== '' || currentRow.length > 0) {
    currentRow.push(currentCell)

    if (currentRow.some(cell => cell.trim() !== '')) {
      rows.push(currentRow)
    }
  }

  return rows
}
