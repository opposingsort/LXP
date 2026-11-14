const fs = require('fs')
const readline = require('readline')

// строку csv превращаем в объект {id: ..., name: ..., ... }
function parseLine(line, columns) {
  const values = line.split(',')
  const row = {}
  for (let i = 0; i < columns.length; i++) {
    row[columns[i]] = values[i] ? values[i].trim() : ''
  }
  return row
}

async function filterCsv(input, output, check) {
  if (!fs.existsSync(input)) {
    throw new Error('Входной файл не найден: ' + input)
  }

  const reader = fs.createReadStream(input, 'utf8')
  const lines = readline.createInterface({ input: reader, crlfDelay: Infinity })
  const writer = fs.createWriteStream(output, 'utf8')

  let columns = null
  let total = 0
  let passed = 0

  for await (const line of lines) {
    if (line.trim() === '') continue

    // первая строка -> заголовок
    if (columns === null) {
      columns = line.split(',').map((c) => c.trim())
      writer.write(line + '\n')
      continue
    }

    total++
    if (check(parseLine(line, columns))) {
      passed++
      writer.write(line + '\n')
    }
  }

  // TODO: Сделай ожидание finish, иначе result.csv бывает пустой
  await new Promise((resolve) => writer.end(resolve))

  if (columns === null) {
    throw new Error('Входной файл пустой')
  }

  return { total: total, passed: passed }
}

module.exports = { filterCsv }
