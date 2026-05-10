import { useState } from 'react'
import { Droplets } from 'lucide-react'

export default function WaterCard({ waterLogs, dailyGoal, onAddWater, loading }) {
  const totalWater = waterLogs.reduce((sum, log) => sum + log.amount_ml, 0)
  const percentage = dailyGoal > 0 ? Math.min(100, Math.round((totalWater / dailyGoal) * 100)) : 0
  const quickAmounts = [250, 500, 1000]

  return (
    <div className="card">
      <div className="card-header">
        <h3>Water Intake</h3>
        <div className="card-icon blue">
          <Droplets size={22} />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div className="stat-value blue" style={{ fontSize: '2.5rem' }}>
          {totalWater}<span style={{ fontSize: '1rem', fontWeight: 500 }}> ml</span>
        </div>
        <div className="stat-label">of {dailyGoal} ml daily goal</div>
      </div>

      <div className="progress-container">
        <div className="progress-label">
          <span>Progress</span>
          <span style={{ fontWeight: 700, color: percentage >= 100 ? 'var(--green-600)' : 'var(--blue-600)' }}>
            {percentage}%
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${percentage}%`,
              background: percentage >= 100
                ? 'linear-gradient(90deg, var(--green-400), var(--green-600))'
                : 'linear-gradient(90deg, var(--blue-400), var(--blue-600))',
            }}
          />
        </div>
      </div>

      <div className="quick-add">
        {quickAmounts.map(amount => (
          <button
            key={amount}
            className="quick-btn"
            onClick={() => onAddWater(amount)}
            disabled={loading}
          >
            +{amount}ml
          </button>
        ))}
      </div>

      {waterLogs.length > 0 && (
        <div className="meal-list" style={{ marginTop: 20, maxHeight: 180, overflowY: 'auto' }}>
          {waterLogs.slice().reverse().map(log => (
            <div key={log.id} className="meal-item">
              <div className="meal-item-left">
                <span className="meal-item-name">{log.amount_ml} ml</span>
                <span className="meal-item-type">
                  {new Date(log.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <Droplets size={16} style={{ color: 'var(--blue-400)' }} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
