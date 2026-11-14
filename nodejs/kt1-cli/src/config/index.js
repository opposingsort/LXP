const path = require('path')
const dotenv = require('dotenv')

const root = path.join(__dirname, '../..')
dotenv.config({ path: path.join(root, '.env'), quiet: true })

const names = ['INPUT_FILE', 'OUTPUT_FILE', 'MIN_AGE', 'CITY_FILTER']
for (const name of names) {
  if (!process.env[name]) {
    throw new Error('В .env нет параметра ' + name)
  }
}

const minAge = Number(process.env.MIN_AGE)
// TODO: Сделай проверку, что MIN_AGE число
if (!Number.isInteger(minAge) || minAge < 0) {
  throw new Error('MIN_AGE должен быть целым числом >= 0')
}

module.exports = {
  inputFile: path.join(root, process.env.INPUT_FILE),
  outputFile: path.join(root, process.env.OUTPUT_FILE),
  minAge: minAge,
  cityFilter: process.env.CITY_FILTER,
}
