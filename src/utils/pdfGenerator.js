import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function generateDailyReport({ userName, date, waterLogs, dietLogs, dailyWaterGoal }) {
  const doc = new jsPDF()
  const pw = doc.internal.pageSize.getWidth()

  // Professional Header
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 0, pw, 40, 'F')
  doc.setFillColor(16, 185, 129)
  doc.rect(0, 36, pw, 6, 'F')

  // Title
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('HEALTH TRACKER - DAILY REPORT', pw / 2, 18, { align: 'center' })
  
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(`${userName} | ${date}`, pw / 2, 30, { align: 'center' })

  // Calculate totals
  const totalWater = waterLogs.reduce((s, l) => s + l.amount_ml, 0)
  const totalCal = dietLogs.reduce((s, l) => s + l.calories, 0)
  const hydPct = dailyWaterGoal > 0 ? Math.min(100, Math.round((totalWater / dailyWaterGoal) * 100)) : 0
  
  // Hydration Status
  let hydrationStatus = 'Low'
  if (hydPct >= 80) hydrationStatus = 'Excellent'
  else if (hydPct >= 60) hydrationStatus = 'Good'
  else if (hydPct >= 40) hydrationStatus = 'Average'

  let y = 55

  // Summary Section
  doc.setTextColor(30, 41, 59)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('DAILY SUMMARY', 14, y)
  y += 8

  // Use autoTable directly (not doc.autoTable)
  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value', 'Status']],
    body: [
      ['Total Water Intake', `${totalWater} ml`, `${hydPct}%`],
      ['Daily Water Goal', `${dailyWaterGoal} ml`, '-'],
      ['Hydration Level', hydrationStatus, hydPct >= 60 ? '✓' : '!'],
      ['Total Calories', `${totalCal} kcal`, '-'],
      ['Meals Logged', `${dietLogs.length}`, dietLogs.length > 0 ? '✓' : '-'],
      ['Water Logs', `${waterLogs.length}`, waterLogs.length > 0 ? '✓' : '-'],
    ],
    theme: 'grid',
    headStyles: { 
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    styles: { 
      fontSize: 10, 
      cellPadding: 5,
      lineColor: [226, 232, 240],
      lineWidth: 0.5
    },
    margin: { left: 14, right: 14 },
  })

  // Water Logs Section
  y = doc.lastAutoTable.finalY + 14
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(37, 99, 235)
  doc.text('WATER INTAKE LOG', 14, y)
  y += 6

  if (waterLogs.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Entry', 'Amount', 'Time Logged']],
      body: waterLogs.map((l, i) => [
        `#${i + 1}`,
        `${l.amount_ml} ml`,
        new Date(l.logged_at).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        })
      ]),
      theme: 'striped',
      headStyles: { 
        fillColor: [37, 99, 235],
        fontStyle: 'bold'
      },
      styles: { 
        fontSize: 10, 
        cellPadding: 4 
      },
      margin: { left: 14, right: 14 },
    })
    y = doc.lastAutoTable.finalY + 14
  } else {
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.setFont('helvetica', 'italic')
    doc.text('No water intake recorded for this day.', 14, y + 4)
    y += 14
  }

  // Add new page if needed
  if (y > 240) { 
    doc.addPage()
    y = 20 
  }

  // Meal Logs Section
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(16, 185, 129)
  doc.text('MEAL LOG', 14, y)
  y += 6

  if (dietLogs.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Entry', 'Meal Type', 'Food Item', 'Calories', 'Time']],
      body: dietLogs.map((l, i) => [
        `#${i + 1}`,
        l.meal_type,
        l.food_name,
        `${l.calories} kcal`,
        new Date(l.logged_at).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        })
      ]),
      theme: 'striped',
      headStyles: { 
        fillColor: [16, 185, 129],
        fontStyle: 'bold'
      },
      styles: { 
        fontSize: 10, 
        cellPadding: 4 
      },
      margin: { left: 14, right: 14 },
    })
  } else {
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.setFont('helvetica', 'italic')
    doc.text('No meals logged for this day.', 14, y + 4)
  }

  // Footer with Page Numbers
  const pages = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.setFont('helvetica', 'normal')
    
    // Left footer
    const generatedDate = new Date().toLocaleDateString('en-US')
    doc.text(`Generated: ${generatedDate}`, 14, doc.internal.pageSize.getHeight() - 10)
    
    // Center footer
    doc.text(
      `DietWater CRM - Health Tracking System`, 
      pw / 2, 
      doc.internal.pageSize.getHeight() - 10, 
      { align: 'center' }
    )
    
    // Right footer
    doc.text(
      `Page ${i}/${pages}`, 
      pw - 14, 
      doc.internal.pageSize.getHeight() - 10, 
      { align: 'right' }
    )
  }

  // Generate filename
  const timestamp = new Date().toISOString().split('T')[0]
  doc.save(`HealthReport_${userName.replace(/\s+/g, '_')}_${timestamp}.pdf`)
}