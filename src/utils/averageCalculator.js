/**
 * Smart average calculation system for Diet & Water CRM
 */

import { getUniqueDays } from './dateUtils'

/**
 * Returns a human-readable label based on the number of unique tracking days.
 * @param {number} days - Number of unique days with logged data
 * @returns {string}
 */
export function getAverageLabel(days) {
  if (days < 2) return 'Not enough data'
  if (days < 7) return `${days}-day average`
  if (days < 30) return 'Weekly average'
  return 'Monthly average'
}

/**
 * Calculate smart averages for water and calorie logs.
 * @param {Array} waterLogs - Array of water log entries
 * @param {Array} dietLogs  - Array of diet log entries
 * @returns {{ avgWater: number, avgCalories: number, uniqueDays: number, label: string }}
 */
export function calculateAverages(waterLogs, dietLogs) {
  // Combine all logs to find all unique days the user has tracked anything
  const allLogs = [...waterLogs, ...dietLogs]
  const uniqueDays = getUniqueDays(allLogs).length

  const totalWater = waterLogs.reduce((sum, l) => sum + l.amount_ml, 0)
  const totalCalories = dietLogs.reduce((sum, l) => sum + l.calories, 0)

  // Avoid division by zero
  const avgWater = uniqueDays > 0 ? Math.round(totalWater / uniqueDays) : 0
  const avgCalories = uniqueDays > 0 ? Math.round(totalCalories / uniqueDays) : 0

  return {
    avgWater,
    avgCalories,
    uniqueDays,
    label: getAverageLabel(uniqueDays),
  }
}

/**
 * Find the best day from logs (highest water or calorie total).
 * @param {Array} waterLogs
 * @param {Array} dietLogs
 * @returns {{ date: string, water: number, calories: number } | null}
 */
export function findBestDay(waterLogs, dietLogs) {
  const dayMap = {}

  waterLogs.forEach(log => {
    const key = new Date(log.logged_at).toISOString().split('T')[0]
    if (!dayMap[key]) dayMap[key] = { water: 0, calories: 0 }
    dayMap[key].water += log.amount_ml
  })

  dietLogs.forEach(log => {
    const key = new Date(log.logged_at).toISOString().split('T')[0]
    if (!dayMap[key]) dayMap[key] = { water: 0, calories: 0 }
    dayMap[key].calories += log.calories
  })

  const entries = Object.entries(dayMap)
  if (entries.length === 0) return null

  // Best day = highest combined score (normalized water/2000 + calories/2000)
  let best = null
  let bestScore = -1

  entries.forEach(([date, data]) => {
    const score = data.water + data.calories
    if (score > bestScore) {
      bestScore = score
      best = { date, water: data.water, calories: data.calories }
    }
  })

  return best
}
