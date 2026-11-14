const express = require('express')
const Joi = require('joi')
const store = require('../data/products')
const validate = require('../middleware/validate')
const { upload, removeFile } = require('../middleware/upload')

const router = express.Router()

const categories = ['electronics', 'clothing', 'food', 'other']

const createSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().allow('').max(500),
  price: Joi.number().positive().precision(2).required(),
  category: Joi.string().valid(...categories).required(),
  stock: Joi.number().integer().min(0),
})

const patchSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().allow('').max(500),
  price: Joi.number().positive().precision(2),
  category: Joi.string().valid(...categories),
  stock: Joi.number().integer().min(0),
}).min(1)

const querySchema = Joi.object({
  category: Joi.string().valid(...categories),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
})

const idSchema = Joi.object({
  id: Joi.number().integer().min(1).required(),
})

function notFound(res, id) {
  res.status(404).json({ error: 'Товар с id ' + id + ' не найден' })
}

router.get('/', validate(querySchema, 'query'), (req, res) => {
  const q = req.data.query

  // TODO: Сделай 400, если maxPrice меньше minPrice
  if (q.minPrice !== undefined && q.maxPrice !== undefined && q.maxPrice < q.minPrice) {
    return res.status(400).json({ error: 'maxPrice не может быть меньше minPrice' })
  }

  let list = store.getAll()
  if (q.category) {
    list = list.filter((p) => p.category === q.category)
  }
  if (q.minPrice !== undefined) {
    list = list.filter((p) => p.price >= q.minPrice)
  }
  if (q.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= q.maxPrice)
  }

  const start = (q.page - 1) * q.limit
  res.json({
    data: list.slice(start, start + q.limit),
    total: list.length,
    page: q.page,
    limit: q.limit,
  })
})

router.get('/:id', validate(idSchema, 'params'), (req, res) => {
  const id = req.data.params.id
  const product = store.findById(id)
  if (!product) return notFound(res, id)
  res.json(product)
})

router.post('/', validate(createSchema), (req, res) => {
  const product = store.add(req.data.body)
  res.status(201).json(product)
})

router.put('/:id', validate(idSchema, 'params'), validate(createSchema), (req, res) => {
  const id = req.data.params.id
  const product = store.findById(id)
  if (!product) return notFound(res, id)

  // put заменяет товар целиком, поэтому необязательные поля сбрасывай
  const body = req.data.body
  if (body.description === undefined) body.description = ''
  if (body.stock === undefined) body.stock = 0
  res.json(store.update(product, body))
})

router.patch('/:id', validate(idSchema, 'params'), validate(patchSchema), (req, res) => {
  const id = req.data.params.id
  const product = store.findById(id)
  if (!product) return notFound(res, id)
  res.json(store.update(product, req.data.body))
})

router.delete('/:id', validate(idSchema, 'params'), (req, res) => {
  const id = req.data.params.id
  const product = store.remove(id)
  if (!product) return notFound(res, id)
  removeFile(product.imageUrl)
  res.status(204).end()
})

router.post('/:id/image', validate(idSchema, 'params'), (req, res, next) => {
  const id = req.data.params.id
  const product = store.findById(id)
  if (!product) return notFound(res, id)

  upload.single('image')(req, res, (err) => {
    if (err) return next(err)
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не передан (поле image)' })
    }
    removeFile(product.imageUrl)
    res.json(store.update(product, { imageUrl: '/uploads/products/' + req.file.filename }))
  })
})

module.exports = router
