import { createContext, useContext, useEffect, useState } from 'react'
import { getActivity, errorText, getTasks, setUserHeader, WS_URL } from '../api'
import type { Activity, Task } from '../types'

type Notification = {
  id: number
  text: string
}

type RealtimeValue = {
  username: string
  login: (name: string) => void
  logout: () => void
  connection: string
  tasks: Task[] | null
  tasksError: string
  online: string[]
  activity: Activity[]
  notifications: Notification[]
  hideNotification: (id: number) => void
  saveTask: (task: Task) => void
  removeTask: (id: number) => void
  // последнее событие с сервера, на него подписывается страница задачи (комментарии)
  lastEvent: any
}

const RealtimeContext = createContext<RealtimeValue>(null!)

export function useRealtime() {
  return useContext(RealtimeContext)
}

// имя храним в sessionStorage, чтобы в каждой вкладке был свой пользователь
const savedName = sessionStorage.getItem('username') || ''
if (savedName) {
  setUserHeader(savedName)
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [username, setUsername] = useState(savedName)
  const [connection, setConnection] = useState('подключение...')
  const [attempt, setAttempt] = useState(0)
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [tasksError, setTasksError] = useState('')
  const [online, setOnline] = useState<string[]>([])
  const [activity, setActivity] = useState<Activity[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [lastEvent, setLastEvent] = useState<any>(null)

  // добавить новую задачу или заменить старую с тем же id
  function saveTask(task: Task) {
    setTasks((old) => {
      if (!old) return old
      if (old.some((t) => t.id === task.id)) {
        return old.map((t) => (t.id === task.id ? task : t))
      }
      return [...old, task]
    })
  }

  function removeTask(id: number) {
    setTasks((old) => (old ? old.filter((t) => t.id !== id) : old))
  }

  function hideNotification(id: number) {
    setNotifications((old) => old.filter((n) => n.id !== id))
  }

  // TODO: Сделай переподключение по таймеру
  useEffect(() => {
    if (!username) return

    let closed = false
    let timer = 0

    getTasks()
      .then((data) => {
        setTasks(data)
        setTasksError('')
      })
      .catch((err) => setTasksError(errorText(err)))

    getActivity()
      .then((data) => setActivity(data))
      .catch(() => {})

    const ws = new WebSocket(WS_URL + '/ws/' + encodeURIComponent(username))

    ws.onopen = () => setConnection('онлайн')

    ws.onclose = () => {
      if (closed) return
      setConnection('нет связи, переподключение...')
      timer = setTimeout(() => setAttempt((a) => a + 1), 3000)
    }

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)

      if (data.type === 'presence') {
        setOnline(data.users)
      } else if (data.type === 'task_created' || data.type === 'task_updated') {
        saveTask(data.task)
      } else if (data.type === 'task_deleted') {
        removeTask(data.task_id)
      } else if (data.type === 'activity') {
        setActivity((old) => {
          if (old.some((a) => a.id === data.activity.id)) return old
          return [data.activity, ...old].slice(0, 50)
        })
      } else if (data.type === 'notification') {
        const id = Date.now()
        setNotifications((old) => [...old, { id: id, text: data.text }])
        // само пропадает через 6 секунд
        setTimeout(() => hideNotification(id), 6000)
      }

      setLastEvent(data)
    }

    return () => {
      closed = true
      clearTimeout(timer)
      ws.close()
    }
  }, [username, attempt])

  function login(name: string) {
    sessionStorage.setItem('username', name)
    setUserHeader(name)
    setConnection('подключение...')
    setUsername(name)
  }

  function logout() {
    sessionStorage.removeItem('username')
    setUsername('')
    setTasks(null)
    setOnline([])
    setActivity([])
    setNotifications([])
  }

  const value = {
    username,
    login,
    logout,
    connection,
    tasks,
    tasksError,
    online,
    activity,
    notifications,
    hideNotification,
    saveTask,
    removeTask,
    lastEvent,
  }

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
}
