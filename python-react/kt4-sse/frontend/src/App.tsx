import { useState } from 'react'
import TaskProgress from './components/TaskProgress'

function App() {
  // runId меняется при каждом запуске, чтобы TaskProgress создавался заново
  const [runId, setRunId] = useState(0)
  const [withError, setWithError] = useState(false)

  function start(err: boolean) {
    setWithError(err)
    setRunId(runId + 1)
  }

  return (
    <div className="app">
      <h2>Выполнение задачи</h2>
      <div className="actions">
        <button onClick={() => start(false)}>запустить</button>
        <button onClick={() => start(true)}>запустить с обрывом</button>
      </div>
      {runId > 0 && <TaskProgress key={runId} withError={withError} />}
    </div>
  )
}

export default App
