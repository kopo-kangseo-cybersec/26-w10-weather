function HourlyChart({ weather, unit, formatTemperature }) {
  const times = weather.hourly?.time || []
  const values = weather.hourly?.temperature_2m || []
  const currentHour = weather.current?.time?.slice(0, 13)
  const currentIndex = times.findIndex((time) => time.startsWith(currentHour))
  const start = currentIndex < 0 ? 0 : currentIndex
  const forecast = times.slice(start, start + 24).map((time, index) => ({
    time,
    temp: values[start + index],
  })).filter((hour) => Number.isFinite(hour.temp))

  if (!forecast.length) return null

  const min = Math.min(...forecast.map((hour) => hour.temp))
  const max = Math.max(...forecast.map((hour) => hour.temp))
  const range = max - min || 1
  const points = forecast.map((hour, index) => {
    const x = 20 + (index / Math.max(forecast.length - 1, 1)) * 560
    const y = 110 - ((hour.temp - min) / range) * 78
    return `${x},${y}`
  }).join(' ')

  return (
    <section className="forecast-card">
      <div className="section-heading">
        <div><p className="eyebrow">NEXT 24 HOURS</p><h2>시간별 기온</h2></div>
        <span className="chart-range">{formatTemperature(min, unit)}° — {formatTemperature(max, unit)}°</span>
      </div>
      <div className="chart-scroll">
        <svg className="hourly-chart" viewBox="0 0 600 145" role="img" aria-label="오늘 시간별 기온 변화">
          <line x1="20" y1="110" x2="580" y2="110" className="chart-grid" />
          <polyline points={points} className="chart-line" />
          {forecast.map((hour, index) => {
            const x = 20 + (index / Math.max(forecast.length - 1, 1)) * 560
            const y = 110 - ((hour.temp - min) / range) * 78
            return (
              <g key={hour.time}>
                {index % 3 === 0 && <circle cx={x} cy={y} r="3.5" className="chart-point" />}
                {index % 3 === 0 && (
                  <text x={x} y="137" textAnchor="middle" className="chart-label">
                    {hour.time.slice(11, 16)}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="hourly-values">
        {forecast.filter((_, index) => index % 6 === 0).map((hour) => (
          <span key={hour.time}>{hour.time.slice(11, 16)} <strong>{formatTemperature(hour.temp, unit)}°</strong></span>
        ))}
      </div>
    </section>
  )
}

export default HourlyChart
