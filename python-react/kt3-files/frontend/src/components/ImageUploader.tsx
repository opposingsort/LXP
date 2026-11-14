import { useState } from 'react'
import { errorText, uploadImage, type UploadedImage } from '../api'

type Props = {
  onUploaded: (image: UploadedImage) => void
}

function ImageUploader({ onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    // старую ссылку на превью освобождаем
    if (preview) URL.revokeObjectURL(preview)

    const f = e.target.files ? e.target.files[0] : null
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : '')
    setError('')
  }

  async function handleUpload() {
    if (!file) return
    setError('')
    setProgress(0)
    try {
      const res = await uploadImage(file, setProgress)
      onUploaded(res.data)
      URL.revokeObjectURL(preview)
      setFile(null)
      setPreview('')
    } catch (err) {
      setError(errorText(err))
    }
    setProgress(null)
  }

  return (
    <div className="uploader">
      <input type="file" accept="image/*" onChange={handleChange} />

      {file && (
        <>
          <img src={preview} alt="предпросмотр" className="preview" />
          <div className="muted">
            {file.name}, {Math.round(file.size / 1024)} КБ
          </div>
        </>
      )}

      <div className="row">
        <button onClick={handleUpload} disabled={!file || progress !== null}>
          загрузить
        </button>
        {progress !== null && (
          <>
            <progress value={progress} max={100} />
            <span>{progress}%</span>
          </>
        )}
      </div>

      {error && <div className="error">Ошибка: {error}</div>}
    </div>
  )
}

export default ImageUploader
