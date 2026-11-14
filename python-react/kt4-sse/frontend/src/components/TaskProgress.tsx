import { useEffect, useState } from 'react'

type Props = {
  withError: boolean
}

function TaskProgress({ withError }: Props) {
  const [percent, setPercent] = useState(0)
  const [status, setStatus] = useState('running')
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    let url = 'http://localhost:8000/progress'
    if (withError) url += '?fail=true'
    const source = new EventSource(url)

    source.addEventListener('progress', (e) => {
      const data = JSON.parse(e.data)
      setPercent(data.percent)
      setLog((old) => [...old, data.percent + '% - ' + data.step])
    })

    source.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data)
      setPercent(data.percent)
      setStatus('done')
      setLog((old) => [...old, data.message])
      source.close()
    })

    // TODO: Сделай закрытие соединения и ошибку в onerror
    source.onerror = () => {
      setStatus('error')
      source.close()
    }

    return () => source.close()
  }, [withError])

  return (
    <div className="box">
      <progress value={percent} max={100} />
      <div>
        {percent}%{status === 'done' && ' - готово'}
        {status === 'running' && ' - выполняется...'}
      </div>
      {status === 'error' && <div className="error">Соединение с сервером прервано, задача не завершена</div>}
      <ul className="log">
        {log.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </div>
  )
}

export default TaskProgress
