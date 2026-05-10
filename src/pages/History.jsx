import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Clock, Droplets, Flame, Trophy, CalendarDays, Hash } from 'lucide-react'
import { getStartOfPrevMonth, getEndOfPrevMonth, getPrevMonthLabel } from '../utils/dateUtils'
import { calculateAverages, findBestDay } from '../utils/averageCalculator'

export default function History({ user }) {
  const [prevWater, setPrevWater] = useState([])
  const [prevDiet, setPrevDiet] = useState([])
  const [allWater, setAllWater] = useState([])
  const [allDiet, setAllDiet] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      const startPrev = getStartOfPrevMonth()
      const endPrev = getEndOfPrevMonth()

      const [pw, pd, aw, ad] = await Promise.all([
        supabase.from('water_logs').select('amount_ml, logged_at').eq('user_id', user.id).gte('logged_at', startPrev).lt('logged_at', endPrev),
        supabase.from('diet_logs').select('calories, food_name, meal_type, logged_at').eq('user_id', user.id).gte('logged_at', startPrev).lt('logged_at', endPrev),
        supabase.from('water_logs').select('amount_ml, logged_at').eq('user_id', user.id),
        supabase.from('diet_logs').select('calories, food_name, meal_type, logged_at').eq('user_id', user.id),
      ])

      setPrevWater(pw.data || [])
      setPrevDiet(pd.data || [])
      setAllWater(aw.data || [])
      setAllDiet(ad.data || [])
      setLoading(false)
    }
    fetchHistory()
  }, [user.id])

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /><span>Loading history...</span></div>
  }

  const prevAvg = calculateAverages(prevWater, prevDiet)
  const allAvg = calculateAverages(allWater, allDiet)
  const bestDay = findBestDay(allWater, allDiet)

  const totalPrevWater = prevWater.reduce((s, l) => s + l.amount_ml, 0)
  const totalPrevCal = prevDiet.reduce((s, l) => s + l.calories, 0)

  return (
    <>
      <div className="page-header">
        <div>
          <h2>History</h2>
          <p>Review your past performance and all-time stats.</p>
        </div>
        <div className="card-icon green" style={{ width: 48, height: 48, borderRadius: 14 }}>
          <Clock size={24} />
        </div>
      </div>

      {/* All-Time Overview */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>📊 All-Time Overview</h3>
          <span className="avg-label-badge">{allAvg.label}</span>
        </div>
        {allAvg.uniqueDays < 2 ? (
          <div className="no-data">Not enough data yet. Keep logging to see your all-time stats!</div>
        ) : (
          <div className="stat-row" style={{ marginBottom: 0 }}>
            <div className="stat-card">
              <Droplets size={24} style={{ color: 'var(--blue-500)', marginBottom: 6 }} />
              <div className="stat-value blue">{allAvg.avgWater}<span style={{ fontSize: '.8rem', fontWeight: 500 }}> ml/day</span></div>
              <div className="stat-label">Avg Water Intake</div>
            </div>
            <div className="stat-card">
              <Flame size={24} style={{ color: 'var(--orange-500)', marginBottom: 6 }} />
              <div className="stat-value orange">{allAvg.avgCalories}<span style={{ fontSize: '.8rem', fontWeight: 500 }}> kcal/day</span></div>
              <div className="stat-label">Avg Calories</div>
            </div>
            <div className="stat-card">
              <CalendarDays size={24} style={{ color: 'var(--green-500)', marginBottom: 6 }} />
              <div className="stat-value green">{allAvg.uniqueDays}</div>
              <div className="stat-label">Total Days Tracked</div>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        {/* Previous Month Card */}
        <div className="card">
          <div className="card-header">
            <h3>📆 {getPrevMonthLabel()}</h3>
            <span className="avg-label-badge">{prevAvg.label}</span>
          </div>
          {prevAvg.uniqueDays < 1 ? (
            <div className="no-data">No data from last month</div>
          ) : (
            <div className="month-stats">
              <div className="month-stat-item">
                <span className="month-stat-label">Avg Water</span>
                <span className="month-stat-value blue">{prevAvg.avgWater} ml/day</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Avg Calories</span>
                <span className="month-stat-value orange">{prevAvg.avgCalories} kcal/day</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Total Water</span>
                <span className="month-stat-value blue">{totalPrevWater} ml</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Total Calories</span>
                <span className="month-stat-value orange">{totalPrevCal} kcal</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Days Active</span>
                <span className="month-stat-value green">{prevAvg.uniqueDays}</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Total Entries</span>
                <span className="month-stat-value green">{prevWater.length + prevDiet.length}</span>
              </div>
            </div>
          )}
        </div>

        {/* Best Day + All-Time Entries */}
        <div className="card">
          <div className="card-header">
            <h3>🏆 Highlights</h3>
            <div className="card-icon orange">
              <Trophy size={20} />
            </div>
          </div>

          {bestDay ? (
            <div className="best-day-card">
              <div className="best-day-title">Best Day</div>
              <div className="best-day-date">
                {new Date(bestDay.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              <div className="best-day-stats">
                <div>
                  <Droplets size={16} style={{ color: 'var(--blue-500)' }} />
                  <span>{bestDay.water} ml</span>
                </div>
                <div>
                  <Flame size={16} style={{ color: 'var(--orange-500)' }} />
                  <span>{bestDay.calories} kcal</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="no-data">No best day data yet</div>
          )}

          <div style={{ borderTop: '1px solid var(--slate-100)', margin: '16px 0', paddingTop: 16 }}>
            <div className="month-stats">
              <div className="month-stat-item">
                <span className="month-stat-label">Total Water Entries</span>
                <span className="month-stat-value blue">{allWater.length}</span>
              </div>
              <div className="month-stat-item">
                <span className="month-stat-label">Total Meal Entries</span>
                <span className="month-stat-value orange">{allDiet.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
