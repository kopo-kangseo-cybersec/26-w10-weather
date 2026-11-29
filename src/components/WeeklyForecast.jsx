import { Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from 'lucide-react'
import { getWeatherInfo } from '../api/weather'

const icons = {
  Sun,
  SunDim: Sun,
  CloudSun,
  Cloud,
  CloudFog: Cloud,
  CloudDrizzle,
  CloudRain,
  Snowflake: CloudSnow,
  CloudLightning,
}

function WeeklyForecast({ weather, unit, formatTemperature }) {
  const daily = weather.daily
  if (!daily?.time?.length) return null

  return (
    <section className="forecast-card">
      <div className="section-heading">
        <div><p className="eyebrow">7 DAY FORECAST</p><h2>주간 예보</h2></div>
      </div>
      <div className="weekly-list">
        {daily.time.slice(0, 7).map((date, index) => {
          const info = getWeatherInfo(daily.weather_code[index])
          const Icon = icons[info.icon] || Cloud
          const label = index === 0
            ? '오늘'
            : new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(new Date(`${date}T12:00:00`))
          return (
            <article className="day-forecast" key={date}>
              <span className="day-name">{label}</span>
              <Icon size={22} color={info.color} aria-label={info.label} />
              <span className="day-condition">{info.label}</span>
              <div className="day-temperatures">
                <strong>{formatTemperature(daily.temperature_2m_max[index], unit)}°</strong>
                <span>{formatTemperature(daily.temperature_2m_min[index], unit)}°</span>
              </div>
              <span className="rain-chance">☂ {daily.precipitation_probability_max?.[index] ?? 0}%</span>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default WeeklyForecast
