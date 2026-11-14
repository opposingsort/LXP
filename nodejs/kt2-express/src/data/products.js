const startProducts = require('./products.json')

let products = []
let nextId = 1

function add(data) {
  const now = new Date().toISOString()
  const product = {
    id: nextId,
    name: data.name,
    description: data.description || '',
    price: data.price,
    category: data.category,
    stock: data.stock || 0,
    imageUrl: null,
    createdAt: now,
    updatedAt: now,
  }
  nextId++
  products.push(product)
  return product
}

function getAll() {
  return products
}

function findById(id) {
  return products.find((p) => p.id === id)
}

function update(product, data) {
  for (const key in data) {
    product[key] = data[key]
  }
  product.updatedAt = new Date().toISOString()
  return product
}

function remove(id) {
  const product = findById(id)
  if (!product) return null
  products = products.filter((p) => p.id !== id)
  return product
}

for (const p of startProducts) {
  add(p)
}

module.exports = { getAll, add, findById, update, remove }
