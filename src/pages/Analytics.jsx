import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts'
import { TrendingUp, Calendar, ArrowLeftRight } from 'lucide-react'
import {
  getLastNDays, formatDayShort, toDateKey,
  getStartOfMonth, getStartOfPrevMonth, getEndOfPrevMonth,
  getCurrentMonthLabel, getPrevMonthLabel,
} from '../utils/dateUtils'
import { calculateAverages } from '../utils/averageCalculator'

export default function Analytics({ user }) {
  const [waterData, setWaterData] = useState([])
  const [calorieData, setCalorieData] = useState([])
  const [curMonth, setCurMonth] = useState({ water: [], diet: [] })
  const [prevMonth, setPrevMonth] = useState({ water: [], diet: [] })
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('weekly') // 'weekly' | 'monthly'

  useEffect(() => {
    async function fetchAll() {
      const days = getLastNDays(7)
      const startWeek = days[0].toISOString()
      const startCur = getStartOfMonth()
      const startPrev = getStartOfPrevMonth()
      const endPrev = getEndOfPrevMonth()

      const [weekWater, weekDiet, curWater, curDiet, prevWater, prevDiet] = await Promise.all([
        supabase.from('water_logs').select('amount_ml, logged_at').eq('user_id', user.id).gte('logged_at', startWeek),
        supabase.from('diet_logs').select('calories, logged_at').eq('user_id', user.id).gte('logged_at', startWeek),
        supabase.from('water_logs').select('amount_ml, logged_at').eq('user_id', user.id).gte('logged_at', startCur),
        supabase.from('diet_logs').select('calories, logged_at').eq('user_id', user.id).gte('logged_at', startCur),
        supabase.from('water_logs').select('amount_ml, logged_at').eq('user_id', user.id).gte('logged_at', startPrev).lt('logged_at', endPrev),
        supabase.from('diet_logs').select('calories, logged_at').eq('user_id', user.id).gte('logged_at', startPrev).lt('logged_at', endPrev),
      ])

      // Build weekly chart data
      const wMap = {}; const cMap = {}
      days.forEach(d => { const k = toDateKey(d); wMap[k] = 0; cMap[k] = 0 })
      ;(weekWater.data || []).forEach(l => { const k = toDateKey(new Date(l.logged_at)); if (wMap[k] !== undefined) wMap[k] += l.amount_ml })
      ;(weekDiet.data || []).forEach(l => { const k = toDateKey(new Date(l.logged_at)); if (cMap[k] !== undefined) cMap[k] += l.calories })

      setWaterData(days.map(d => ({ day: formatDayShort(d), water: wMap[toDateKey(d)] })))
      setCalorieData(days.map(d => ({ day: formatDayShort(d), calories: cMap[toDateKey(d)] })))

      setCurMonth({ water: curWater.data || [], diet: curDiet.data || [] })
      setPrevMonth({ water: prevWater.data || [], diet: prevDiet.data || [] })
      setLoading(false)
    }
    fetchAll()
  }, [user.id])

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /><span>Loading analytics...</span></div>
  }

  const totalWeekWater = waterData.reduce((s, d) => s + d.water, 0)
  const totalWeekCal = calorieData.reduce((s, d) => s + d.calories, 0)
  const avgWeekWater = Math.round(totalWeekWater / 7)
  const avgWeekCal = Math.round(totalWeekCal / 7)

  const curAvg = calculateAverages(curMonth.water, curMonth.diet)
  const prevAvg = calculateAverages(prevMonth.water, prevMonth.diet)

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Analytics</h2>
          <p>Your health trends and monthly comparisons.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`toggle-btn ${view === 'weekly' ? 'active' : ''}`} onClick={() => setView('weekly')}>
            <Calendar size={16} /> Weekly
          </button>
          <button className={`toggle-btn ${view === 'monthly' ? 'active' : ''}`} onClick={() => setView('monthly')}>
            <ArrowLeftRight size={16} /> Monthly
          </button>
        </div>
      </div>

      {view === 'weekly' && (
        <>
          <div className="stat-row">
            <div className="stat-card">
              <div className="stat-value blue">{totalWeekWater}<span style={{ fontSize: '.85rem', fontWeight: 500 }}> ml</span></div>
              <div className="stat-label">Total Water This Week</div>
            </div>
            <div className="stat-card">
              <div className="stat-value orange">{totalWeekCal}<span style={{ fontSize: '.85rem', fontWeight: 500 }}> kcal</span></div>
              <div className="stat-label">Total Calories This Week</div>
            </div>
            <div className="stat-card">
              <div className="stat-value green">{avgWeekWater}<span style={{ fontSize: '.85rem', fontWeight: 500 }}> ml</span></div>
              <div className="stat-label">Avg Daily Water</div>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="card chart-card">
              <h3 style={{ color: 'var(--blue-600)' }}>💧 Weekly Water Intake</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={waterData}>
                  <defs>
                    <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,.95)', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13 }} />
                  <Area type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={3} fill="url(#waterGrad)" name="Water (ml)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="card chart-card">
              <h3 style={{ color: 'var(--orange-600)' }}>🔥 Weekly Calorie Intake</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={calorieData}>
                  <defs>
                    <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#fb923c" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,.95)', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13 }} />
                  <Bar dataKey="calories" fill="url(#calGrad)" radius={[6, 6, 0, 0]} name="Calories (kcal)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {view === 'monthly' && (
        <>
          {/* Month Comparison Cards */}
          <div className="dashboard-grid" style={{ marginBottom: 24 }}>
            {/* Current Month */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ color: 'var(--green-600)' }}>📅 {getCurrentMonthLabel()}</h3>
                <span className="avg-label-badge">{curAvg.label}</span>
              </div>
              {curAvg.uniqueDays < 1 ? (
                <div className="no-data">No data yet this month</div>
              ) : (
                <div className="month-stats">
                  <div className="month-stat-item">
                    <span className="month-stat-label">Avg Water</span>
                    <span className="month-stat-value blue">{curAvg.avgWater} ml/day</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Avg Calories</span>
                    <span className="month-stat-value orange">{curAvg.avgCalories} kcal/day</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Days Tracked</span>
                    <span className="month-stat-value green">{curAvg.uniqueDays}</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Total Water</span>
                    <span className="month-stat-value blue">{curMonth.water.reduce((s, l) => s + l.amount_ml, 0)} ml</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Total Calories</span>
                    <span className="month-stat-value orange">{curMonth.diet.reduce((s, l) => s + l.calories, 0)} kcal</span>
                  </div>
                </div>
              )}
            </div>

            {/* Previous Month */}
            <div className="card">
              <div className="card-header">
                <h3 style={{ color: 'var(--slate-500)' }}>📆 {getPrevMonthLabel()}</h3>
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
                    <span className="month-stat-label">Days Tracked</span>
                    <span className="month-stat-value green">{prevAvg.uniqueDays}</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Total Water</span>
                    <span className="month-stat-value blue">{prevMonth.water.reduce((s, l) => s + l.amount_ml, 0)} ml</span>
                  </div>
                  <div className="month-stat-item">
                    <span className="month-stat-label">Total Calories</span>
                    <span className="month-stat-value orange">{prevMonth.diet.reduce((s, l) => s + l.calories, 0)} kcal</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Month-over-Month Comparison */}
          {curAvg.uniqueDays >= 1 && prevAvg.uniqueDays >= 1 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <h3><ArrowLeftRight size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />Month-over-Month</h3>
              </div>
              <div className="comparison-grid">
                <CompareRow label="Avg Water" cur={curAvg.avgWater} prev={prevAvg.avgWater} unit="ml" />
                <CompareRow label="Avg Calories" cur={curAvg.avgCalories} prev={prevAvg.avgCalories} unit="kcal" />
                <CompareRow label="Days Tracked" cur={curAvg.uniqueDays} prev={prevAvg.uniqueDays} unit="days" />
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}

function CompareRow({ label, cur, prev, unit }) {
  const diff = cur - prev
  const pct = prev > 0 ? Math.round((diff / prev) * 100) : 0
  const isUp = diff > 0
  const isZero = diff === 0

  return (
    <div className="compare-row">
      <span className="compare-label">{label}</span>
      <span className="compare-values">
        <span style={{ color: 'var(--slate-400)', fontSize: '.8rem' }}>{prev} →</span>{' '}
        <strong>{cur} {unit}</strong>
      </span>
      <span className={`compare-badge ${isZero ? '' : isUp ? 'up' : 'down'}`}>
        {isZero ? '—' : `${isUp ? '+' : ''}${pct}%`}
      </span>
    </div>
  )
}
