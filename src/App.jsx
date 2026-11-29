import { useEffect, useState } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  MapPin,
  Sun,
  Wind,
} from 'lucide-react'
import {
  DEFAULT_CITIES,
  fetchAirQualityData,
  fetchWeatherData,
  getAirQualityStatus,
  getWeatherInfo,
} from './api/weather'
import CitySearch from './components/CitySearch'
import HourlyChart from './components/HourlyChart'
import WeeklyForecast from './components/WeeklyForecast'
import './App.css'

const weatherIcons = {
  Sun,
  SunDim: Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  Snowflake: CloudSnow,
  CloudLightning,
}

function formatTemperature(value, unit) {
  if (!Number.isFinite(value)) return '--'
  return Math.round(unit === 'F' ? (value * 9) / 5 + 32 : value)
}

function App() {
  const [city, setCity] = useState(DEFAULT_CITIES[0])
  const [weather, setWeather] = useState(null)
  const [air, setAir] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [unit, setUnit] = useState('C')

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      fetchWeatherData(city.lat, city.lon, controller.signal),
      fetchAirQualityData(city.lat, city.lon, controller.signal),
    ])
      .then(([weatherData, airData]) => {
        setWeather(weatherData)
        setAir(airData)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || '날씨 정보를 불러오지 못했습니다.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [city, retryToken])

  function chooseCity(nextCity) {
    setLoading(true)
    setError('')
    setCity(nextCity)
  }

  const current = weather?.current
  const currentInfo = current ? getWeatherInfo(current.weather_code) : null
  const theme = current?.is_day === 0
    ? 'night'
    : current?.weather_code >= 51
      ? 'rain'
      : current?.weather_code === 3 || current?.weather_code === 45 || current?.weather_code === 48
        ? 'cloudy'
        : 'sunny'
  const WeatherIcon = weatherIcons[currentInfo?.icon] || Cloud
  const currentAir = air?.current
  const airStatus = currentAir
    ? getAirQualityStatus(currentAir.pm10, currentAir.pm2_5)
    : null

  return (
    <main className={`dashboard theme-${theme}`}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="오늘의 하늘 홈">
          <span className="brand-mark"><Sun size={20} /></span>
          <span>오늘의 하늘</span>
        </a>
        <p>OPEN-METEO · LIVE FORECAST</p>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">WEATHER & AIR QUALITY</p>
          <h1>하늘을 확인해요<span>.</span></h1>
          <p className="subtitle">지금 필요한 날씨와 공기 정보를 한눈에</p>
        </div>
        <div className="updated"><span className="live-dot" /> 실시간 업데이트</div>
      </section>

      <div className="search-row">
        <CitySearch onSelect={chooseCity} />
        <button
          type="button"
          className="unit-toggle"
          aria-label={`온도 단위: 현재 ${unit === 'C' ? '섭씨, 누르면 화씨' : '화씨, 누르면 섭씨'}`}
          onClick={() => setUnit((value) => value === 'C' ? 'F' : 'C')}
        >
          °{unit} <span>온도 단위</span>
        </button>
      </div>

      <nav className="city-list" aria-label="주요 도시">
        {DEFAULT_CITIES.map((item) => (
          <button
            type="button"
            key={item.name}
            className={city.name === item.name ? 'city-button active' : 'city-button'}
            aria-pressed={city.name === item.name}
            onClick={() => chooseCity(item)}
          >
            {item.name}
          </button>
        ))}
      </nav>

      {error && (
        <div role="alert" className="notice error">
          <span>{error}</span>
          <button type="button" onClick={() => {
            setLoading(true)
            setError('')
            setRetryToken((token) => token + 1)
          }}>다시 시도</button>
        </div>
      )}

      {loading ? (
        <div className="notice loading" role="status">날씨와 공기 정보를 불러오는 중...</div>
      ) : weather && air ? (
        <>
          <section className="overview">
            <article className="weather-card">
              <div className="card-kicker"><MapPin size={16} /> {city.name}</div>
              <div className="current-weather">
                <div>
                  <p className="temperature">{formatTemperature(current?.temperature_2m, unit)}°</p>
                  <p className="condition">{currentInfo?.label}</p>
                </div>
                <WeatherIcon className="weather-symbol" size={76} strokeWidth={1.5} />
              </div>
              <div className="weather-details">
                <div><span>체감 온도</span><strong>{formatTemperature(current?.apparent_temperature, unit)}°</strong></div>
                <div><span>습도</span><strong><Droplets size={15} /> {current?.relative_humidity_2m ?? '--'}%</strong></div>
                <div><span>풍속</span><strong><Wind size={15} /> {current?.wind_speed_10m ?? '--'} km/h</strong></div>
              </div>
            </article>

            <article className="air-card">
              <div className="section-heading">
                <div><p className="eyebrow">AIR QUALITY</p><h2>미세먼지</h2></div>
                {airStatus && <span className="air-badge" style={{ '--badge': airStatus.badgeColor }}>{airStatus.status}</span>}
              </div>
              <div className="pollutants">
                <div className="pollutant"><span>PM10 <small>미세먼지</small></span><strong>{currentAir?.pm10 ?? '--'}<small> μg/m³</small></strong></div>
                <div className="pollutant"><span>PM2.5 <small>초미세먼지</small></span><strong>{currentAir?.pm2_5 ?? '--'}<small> μg/m³</small></strong></div>
              </div>
              <p className="air-footnote">한국 환경부 등급 기준</p>
            </article>
          </section>

          <HourlyChart weather={weather} unit={unit} formatTemperature={formatTemperature} />
          <WeeklyForecast weather={weather} unit={unit} formatTemperature={formatTemperature} />
        </>
      ) : null}

      <footer>날씨 데이터 제공: Open-Meteo · 모든 연결은 HTTPS를 사용합니다.</footer>
    </main>
  )
}

export default App
