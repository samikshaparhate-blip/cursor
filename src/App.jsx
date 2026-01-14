import { useState, useEffect, useMemo } from 'react'

const getISODate = (date = new Date()) => date.toISOString().split('T')[0]

// This is our main Habit Tracker component
function App() {
  const todayISO = useMemo(() => getISODate(), [])
  const [selectedDate, setSelectedDate] = useState(todayISO)
  // habitHistory stores habits per date: { '2024-06-01': [ {id, name, completedToday} ] }
  const [habitHistory, setHabitHistory] = useState({})
  const [inputValue, setInputValue] = useState('')

  // Load saved habits on first render (supports legacy single-day storage)
  useEffect(() => {
    const savedHistory = localStorage.getItem('habitHistory')
    const legacyHabits = localStorage.getItem('habits')

    if (savedHistory) {
      setHabitHistory(JSON.parse(savedHistory))
    } else if (legacyHabits) {
      setHabitHistory({ [todayISO]: JSON.parse(legacyHabits) })
    }
  }, [todayISO])

  // Save habits whenever history changes
  useEffect(() => {
    localStorage.setItem('habitHistory', JSON.stringify(habitHistory))
  }, [habitHistory])

  const habits = habitHistory[selectedDate] || []

  // Add new habit to the selected date
  const addHabit = () => {
    if (inputValue.trim() === '') return
    const newHabit = {
      id: Date.now(),
      name: inputValue.trim(),
      completedToday: false,
    }
    setHabitHistory((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newHabit],
    }))
    setInputValue('')
  }

  // Toggle completed state for selected date
  const toggleHabit = (habitId) => {
    setHabitHistory((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map((habit) =>
        habit.id === habitId
          ? { ...habit, completedToday: !habit.completedToday }
          : habit,
      ),
    }))
  }

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') addHabit()
  }

  // KPI calculations for the selected date
  const { completedCount, totalCount, remainingCount, completionPercentage } = useMemo(() => {
    const completed = habits.filter((h) => h.completedToday).length
    const total = habits.length
    const remaining = Math.max(total - completed, 0)
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0
    return { completedCount: completed, totalCount: total, remainingCount: remaining, completionPercentage: percent }
  }, [habits])

  const friendlyDate = useMemo(() => {
    return new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(new Date(selectedDate))
  }, [selectedDate])

  const shiftDate = (days) => {
    const next = new Date(selectedDate)
    next.setDate(next.getDate() + days)
    setSelectedDate(getISODate(next))
  }

  return (
    <div className="app">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Hello there,</p>
          <h1>My Habit Tracker</h1>
          <p className="subhead">You have {remainingCount} left on this day</p>
        </div>
        <div className="pill">{friendlyDate}</div>
      </header>

      <section className="date-switcher">
        <button aria-label="Previous day" onClick={() => shiftDate(-1)}>&larr;</button>
        <div className="date-display">
          <p className="label">Viewing</p>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={todayISO}
          />
        </div>
        <button aria-label="Next day" onClick={() => shiftDate(1)} disabled={selectedDate >= todayISO}>&rarr;</button>
      </section>

      <section className="kpi-grid">
        <div className="kpi-card purple">
          <div className="kpi-icon">🗓️</div>
          <div>
            <p className="label">Habits this day</p>
            <p className="value">{totalCount}</p>
          </div>
        </div>
        <div className="kpi-card yellow">
          <div className="kpi-icon">✅</div>
          <div>
            <p className="label">Completed</p>
            <p className="value">{completedCount}</p>
          </div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-icon">📋</div>
          <div>
            <p className="label">Remaining</p>
            <p className="value">{remainingCount}</p>
          </div>
        </div>
        <div className="kpi-card pink">
          <div className="kpi-icon">🎯</div>
          <div>
            <p className="label">Completion</p>
            <p className="value">{completionPercentage}%</p>
          </div>
        </div>
      </section>

      <section className="input-card">
        <div className="input-row">
          <input
            type="text"
            placeholder="Add a new habit..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button onClick={addHabit}>Add</button>
        </div>
        <p className="hint">Tip: press Enter to add quickly</p>
      </section>

      <section className="list-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Habits on {friendlyDate}</p>
            <h3>Review & check off</h3>
          </div>
          <div className="badge">{completedCount} / {totalCount || 1}</div>
        </div>

        <div className="habits-list">
          {habits.length === 0 ? (
            <p className="no-habits">No habits yet for this day. Add one above!</p>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className={`habit-item ${habit.completedToday ? 'completed-item' : ''}`}
              >
                <label>
                  <input
                    type="checkbox"
                    checked={habit.completedToday}
                    onChange={() => toggleHabit(habit.id)}
                  />
                  <span className={habit.completedToday ? 'completed' : ''}>
                    {habit.name}
                  </span>
                </label>
                <span className="status-chip">
                  {habit.completedToday ? 'Done' : 'Pending'}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default App


