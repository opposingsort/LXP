const fs = require('fs')
const path = require('path')
const multer = require('multer')
const config = require('../config')

fs.mkdirSync(config.uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: config.uploadDir,
  filename: (req, file, cb) => {
    let ext = '.jpg'
    if (file.mimetype === 'image/png') ext = '.png'
    cb(null, 'product-' + req.params.id + '-' + Date.now() + ext)
  },
})

// TODO: Сделай фильтр: только jpeg и png
function fileFilter(req, file, cb) {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
    cb(null, true)
  } else {
    const err = new Error('Можно загружать только JPEG и PNG')
    err.status = 400
    cb(err)
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: config.maxFileSize, files: 1 },
})

// удаляем старую картинку товара, если была
function removeFile(imageUrl) {
  if (!imageUrl) return
  const name = path.basename(imageUrl)
  fs.unlink(path.join(config.uploadDir, name), () => {})
}

module.exports = { upload, removeFile }
