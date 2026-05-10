import { FileDown } from 'lucide-react'
import { generateDailyReport } from '../utils/pdfGenerator'

export default function ReportButton({ userName, waterLogs, dietLogs, dailyWaterGoal }) {
  
  const handleDownload = () => {
    console.log('🔥 BUTTON CLICKED!')
    console.log('User:', userName)
    console.log('Water logs:', waterLogs)
    console.log('Diet logs:', dietLogs)
    
    try {
      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })

      generateDailyReport({
        userName,
        date: today,
        waterLogs,
        dietLogs,
        dailyWaterGoal
      })
      
      console.log('✅ PDF GENERATED!')
    } catch (error) {
      console.error('❌ ERROR:', error)
      alert('PDF Error: ' + error.message)
    }
  }

  const buttonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(37, 99, 235, 0.2)',
  }

  return (
    <button 
      onClick={handleDownload}
      style={buttonStyle}
      onMouseEnter={(e) => {
        e.target.style.transform = 'translateY(-2px)'
        e.target.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.3)'
      }}
      onMouseLeave={(e) => {
        e.target.style.transform = 'translateY(0)'
        e.target.style.boxShadow = '0 2px 8px rgba(37, 99, 235, 0.2)'
      }}
    >
      <FileDown size={18} />
      Download Report
    </button>
  )
}