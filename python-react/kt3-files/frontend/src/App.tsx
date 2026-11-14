import { useEffect, useState } from 'react'
import { api, type UploadedImage } from './api'
import ImageUploader from './components/ImageUploader'

function App() {
  const [images, setImages] = useState<UploadedImage[]>([])
  const [last, setLast] = useState<UploadedImage | null>(null)

  useEffect(() => {
    api
      .get('/images')
      .then((res) => setImages(res.data))
      .catch(() => setImages([]))
  }, [])

  function handleUploaded(image: UploadedImage) {
    setLast(image)
    setImages([image, ...images])
  }

  return (
    <div className="app">
      <h2>Загрузка изображений</h2>
      <p className="muted">PNG или JPEG до 5 МБ</p>

      <ImageUploader onUploaded={handleUploaded} />

      {last && (
        <>
          <h3>Загружено</h3>
          <img src={last.thumbnail_url} alt={last.filename} className="thumb" />
          <a href={last.original_url} target="_blank">
            оригинал {last.width}x{last.height}
          </a>
        </>
      )}

      {images.length > 0 && (
        <>
          <h3>Все картинки</h3>
          <div className="grid">
            {images.map((img) => (
              <div key={img.id} className="card">
                <img src={img.thumbnail_url} alt={img.filename} height={100} className="thumb" />
                {img.filename}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default App
