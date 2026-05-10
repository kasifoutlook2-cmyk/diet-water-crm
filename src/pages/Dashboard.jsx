import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import WaterCard from '../components/WaterCard'
import DietCard from '../components/DietCard'
import ReportButton from '../components/ReportButton'
import { Activity, Droplets, Flame, TrendingUp } from 'lucide-react'
import { getStartOfDay } from '../utils/dateUtils'
import { calculateAverages } from '../utils/averageCalculator'

function getDailyStatus(hydrationPct, totalCalories) {
  if (hydrationPct >= 80 && totalCalories > 0) return 'good'
  if (hydrationPct >= 40 || totalCalories > 0) return 'average'
  return 'low'
}

const statusLabels = { good: 'Great Day!', average: 'Average', low: 'Needs Improvement' }

export default function Dashboard({ user, profile }) {
  const [waterLogs, setWaterLogs] = useState([])
  const [dietLogs, setDietLogs] = useState([])
  const [allWaterLogs, setAllWaterLogs] = useState([])
  const [allDietLogs, setAllDietLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchData = useCallback(async () => {
    const startOfDay = getStartOfDay()

    // Fetch today's data + all-time data in parallel
    const [waterRes, dietRes, allWaterRes, allDietRes] = await Promise.all([
      supabase
        .from('water_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('logged_at', startOfDay)
        .order('logged_at', { ascending: true }),
      supabase
        .from('diet_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('logged_at', startOfDay)
        .order('logged_at', { ascending: true }),
      supabase
        .from('water_logs')
        .select('amount_ml, logged_at')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: true }),
      supabase
        .from('diet_logs')
        .select('calories, logged_at')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: true }),
    ])

    if (waterRes.data) setWaterLogs(waterRes.data)
    if (dietRes.data) setDietLogs(dietRes.data)
    if (allWaterRes.data) setAllWaterLogs(allWaterRes.data)
    if (allDietRes.data) setAllDietLogs(allDietRes.data)
    setLoading(false)
  }, [user.id])

  useEffect(() => { fetchData() }, [fetchData])

  const addWater = async (amount) => {
    setActionLoading(true)
    const { data, error } = await supabase
      .from('water_logs')
      .insert([{ user_id: user.id, amount_ml: amount, logged_at: new Date().toISOString() }])
      .select()
    if (error) console.error('Water log error:', error)
    if (!error && data) {
      setWaterLogs(prev => [...prev, ...data])
      setAllWaterLogs(prev => [...prev, ...data])
    }
    setActionLoading(false)
  }

  const addMeal = async (meal) => {
    setActionLoading(true)
    const { data, error } = await supabase
      .from('diet_logs')
      .insert([{ user_id: user.id, ...meal, logged_at: new Date().toISOString() }])
      .select()
    if (error) console.error('Meal log error:', error)
    if (!error && data) {
      setDietLogs(prev => [...prev, ...data])
      setAllDietLogs(prev => [...prev, ...data])
    }
    setActionLoading(false)
  }

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /><span>Loading dashboard...</span></div>
  }

  const totalWater = waterLogs.reduce((s, l) => s + l.amount_ml, 0)
  const totalCalories = dietLogs.reduce((s, l) => s + l.calories, 0)
  const dailyGoal = profile?.daily_water_goal || 2310
  const hydrationPct = dailyGoal > 0 ? Math.min(100, Math.round((totalWater / dailyGoal) * 100)) : 0
  const status = getDailyStatus(hydrationPct, totalCalories)

  // Smart averages from all-time data
  const averages = calculateAverages(allWaterLogs, allDietLogs)

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome back, {profile?.name || 'User'}! Here's your daily health overview.</p>
        </div>
        <ReportButton
          userName={profile?.name || 'User'}
          waterLogs={waterLogs}
          dietLogs={dietLogs}
          dailyWaterGoal={dailyGoal}
        />
      </div>

      {/* Today's Stats */}
      <div className="stat-row">
        <div className="stat-card">
          <Droplets size={28} style={{ color: 'var(--blue-500)', marginBottom: 8 }} />
          <div className="stat-value blue">{totalWater}<span style={{ fontSize: '.9rem', fontWeight: 500 }}> ml</span></div>
          <div className="stat-label">Water Today</div>
        </div>
        <div className="stat-card">
          <Flame size={28} style={{ color: 'var(--orange-500)', marginBottom: 8 }} />
          <div className="stat-value orange">{totalCalories}<span style={{ fontSize: '.9rem', fontWeight: 500 }}> kcal</span></div>
          <div className="stat-label">Calories Today</div>
        </div>
        <div className="stat-card">
          <Activity size={28} style={{ color: status === 'good' ? 'var(--green-500)' : status === 'average' ? 'var(--orange-500)' : '#dc2626', marginBottom: 8 }} />
          <div className={`status-badge ${status}`} style={{ margin: '0 auto' }}>
            <span className="status-dot" />
            {statusLabels[status]}
          </div>
          <div className="stat-label" style={{ marginTop: 8 }}>Daily Status</div>
        </div>
      </div>

      {/* Dynamic Average Card */}
      <div className="card avg-card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>
            <TrendingUp size={18} style={{ verticalAlign: 'middle', marginRight: 8, color: 'var(--green-500)' }} />
            Smart Averages
          </h3>
          <span className="avg-label-badge">{averages.label}</span>
        </div>
        {averages.uniqueDays < 2 ? (
          <div className="no-data" style={{ padding: 16 }}>
            Log for at least 2 days to see your averages. Keep tracking!
          </div>
        ) : (
          <div className="avg-grid">
            <div className="avg-item">
              <Droplets size={22} style={{ color: 'var(--blue-500)' }} />
              <div>
                <div className="avg-value blue">{averages.avgWater} <span>ml/day</span></div>
                <div className="avg-sublabel">Avg Water Intake</div>
              </div>
            </div>
            <div className="avg-item">
              <Flame size={22} style={{ color: 'var(--orange-500)' }} />
              <div>
                <div className="avg-value orange">{averages.avgCalories} <span>kcal/day</span></div>
                <div className="avg-sublabel">Avg Calorie Intake</div>
              </div>
            </div>
            <div className="avg-item">
              <Activity size={22} style={{ color: 'var(--green-500)' }} />
              <div>
                <div className="avg-value green">{averages.uniqueDays}</div>
                <div className="avg-sublabel">Days Tracked</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <WaterCard waterLogs={waterLogs} dailyGoal={dailyGoal} onAddWater={addWater} loading={actionLoading} />
        <DietCard dietLogs={dietLogs} onAddMeal={addMeal} loading={actionLoading} />
      </div>
    </>
  )
}
