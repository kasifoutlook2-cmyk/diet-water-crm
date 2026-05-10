/**
 * Date utility functions for Diet & Water CRM
 */

/** Get start of today as ISO string */
export function getStartOfDay() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** Get start of current month as ISO string */
export function getStartOfMonth() {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** Get start of previous month as ISO string */
export function getStartOfPrevMonth() {
  const d = new Date()
  d.setMonth(d.getMonth() - 1)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** Get end of previous month (= start of current month) as ISO string */
export function getEndOfPrevMonth() {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** Get the last N days as Date objects (including today) */
export function getLastNDays(n) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    d.setHours(0, 0, 0, 0)
    days.push(d)
  }
  return days
}

/** Format a Date as 'Mon May 1' style */
export function formatDayShort(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Format a Date as 'YYYY-MM-DD' */
export function toDateKey(date) {
  return date.toISOString().split('T')[0]
}

/** Extract unique date keys from an array of logs with a logged_at field */
export function getUniqueDays(logs) {
  const set = new Set()
  logs.forEach(log => {
    set.add(toDateKey(new Date(log.logged_at)))
  })
  return Array.from(set)
}

/** Get a human-readable month name, e.g. "May 2026" */
export function getMonthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

/** Get the previous month label */
export function getPrevMonthLabel() {
  const d = new Date()
  d.setMonth(d.getMonth() - 1)
  return getMonthLabel(d)
}

/** Get the current month label */
export function getCurrentMonthLabel() {
  return getMonthLabel(new Date())
}
