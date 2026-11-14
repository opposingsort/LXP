import { useRealtime } from '../realtime/RealtimeProvider'

function ActivityPage() {
  const { activity, online, username } = useRealtime()

  return (
    <>
      <h2>Лента событий</h2>
      <div className="activity">
        {activity.length === 0 ? (
          <p className="muted">Пока ничего не произошло</p>
        ) : (
          <ul className="feed">
            {activity.map((a) => (
              <li key={a.id}>
                <span className="time">{new Date(a.created_at).toLocaleTimeString('ru-RU')}</span>
                {a.text}
              </li>
            ))}
          </ul>
        )}

        <div className="online">
          <b>Онлайн ({online.length})</b>
          {online.map((u) => (
            <div key={u}>
              {u}
              {u === username && ' (вы)'}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default ActivityPage
