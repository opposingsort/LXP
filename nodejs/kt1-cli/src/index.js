const path = require('path')
const config = require('./config')
const { filterCsv } = require('./utils/csv')

function check(row) {
  return Number(row.age) >= config.minAge && row.city === config.cityFilter
}

async function main() {
  console.log('Фильтр: возраст >= ' + config.minAge + ', город = ' + config.cityFilter)

  const stats = await filterCsv(config.inputFile, config.outputFile, check)

  console.log('Обработано строк: ' + stats.total)
  console.log('Прошло фильтр: ' + stats.passed)
  console.log('Результат записан в ' + path.relative(process.cwd(), config.outputFile))
}

main().catch((err) => {
  console.error('Ошибка: ' + err.message)
  process.exit(1)
})
