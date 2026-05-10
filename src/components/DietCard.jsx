import { useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'

export default function DietCard({ dietLogs, onAddMeal, loading }) {
  const [form, setForm] = useState({ meal_type: 'breakfast', food_name: '', calories: '' })
  const totalCalories = dietLogs.reduce((sum, log) => sum + log.calories, 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.food_name.trim() || !form.calories) return
    onAddMeal({ ...form, calories: parseInt(form.calories, 10) })
    setForm({ meal_type: 'breakfast', food_name: '', calories: '' })
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3>Diet Tracker</h3>
        <div className="card-icon orange">
          <UtensilsCrossed size={22} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div className="stat-value orange">{totalCalories}</div>
          <div className="stat-label">Calories Today</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div className="stat-value green">{dietLogs.length}</div>
          <div className="stat-label">Meals Logged</div>
        </div>
      </div>

      <form className="meal-form" onSubmit={handleSubmit}>
        <div className="form-group" style={{ margin: 0 }}>
          <select
            value={form.meal_type}
            onChange={e => setForm(f => ({ ...f, meal_type: e.target.value }))}
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <input
            type="number"
            placeholder="Calories"
            value={form.calories}
            onChange={e => setForm(f => ({ ...f, calories: e.target.value }))}
            min="1"
            required
          />
        </div>
        <div className="form-group full" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="Food name (e.g. Grilled Chicken)"
            value={form.food_name}
            onChange={e => setForm(f => ({ ...f, food_name: e.target.value }))}
            required
          />
        </div>
        <button type="submit" className="btn-add full" disabled={loading}>
          + Add Meal
        </button>
      </form>

      <div className="meal-list">
        {dietLogs.length === 0 && <div className="no-data">No meals logged today</div>}
        {dietLogs.slice().reverse().map(log => (
          <div key={log.id} className="meal-item">
            <div className="meal-item-left">
              <span className="meal-item-name">{log.food_name}</span>
              <span className="meal-item-type">
                {log.meal_type} • {new Date(log.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <span className="meal-item-cal">{log.calories} kcal</span>
          </div>
        ))}
      </div>
    </div>
  )
}
