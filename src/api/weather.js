const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast'
const AIR_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search'

export const DEFAULT_CITIES = [
  { name: '서울 (강서)', lat: 37.5509, lon: 126.8495 },
  { name: '서울 (시청)', lat: 37.5665, lon: 126.978 },
  { name: '인천', lat: 37.4563, lon: 126.7052 },
  { name: '부산', lat: 35.1796, lon: 129.0756 },
  { name: '대구', lat: 35.8714, lon: 128.6014 },
  { name: '대전', lat: 36.3504, lon: 127.3845 },
  { name: '광주', lat: 35.1595, lon: 126.8526 },
  { name: '제주', lat: 33.4996, lon: 126.5312 },
]

async function requestJSON(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Open-Meteo 요청 오류 (HTTP ${response.status})`)
  }
  return response.json()
}

export function getWeatherInfo(code) {
  const weatherMap = {
    0: { label: '맑음', icon: 'Sun', color: '#f59e0b' },
    1: { label: '대체로 맑음', icon: 'SunDim', color: '#fbbf24' },
    2: { label: '구름 조금', icon: 'CloudSun', color: '#60a5fa' },
    3: { label: '흐림', icon: 'Cloud', color: '#94a3b8' },
    45: { label: '안개', icon: 'CloudFog', color: '#64748b' },
    48: { label: '서리 안개', icon: 'CloudFog', color: '#64748b' },
    51: { label: '가벼운 이슬비', icon: 'CloudDrizzle', color: '#38bdf8' },
    53: { label: '이슬비', icon: 'CloudDrizzle', color: '#0284c7' },
    55: { label: '강한 이슬비', icon: 'CloudDrizzle', color: '#0369a1' },
    61: { label: '약한 비', icon: 'CloudRain', color: '#38bdf8' },
    63: { label: '보통 비', icon: 'CloudRain', color: '#0284c7' },
    65: { label: '강한 비', icon: 'CloudRain', color: '#1d4ed8' },
    71: { label: '약한 눈', icon: 'Snowflake', color: '#93c5fd' },
    73: { label: '보통 눈', icon: 'Snowflake', color: '#60a5fa' },
    75: { label: '폭설', icon: 'Snowflake', color: '#2563eb' },
    77: { label: '싸락눈', icon: 'Snowflake', color: '#93c5fd' },
    80: { label: '약한 소나기', icon: 'CloudRain', color: '#38bdf8' },
    81: { label: '보통 소나기', icon: 'CloudRain', color: '#0284c7' },
    82: { label: '강한 소나기', icon: 'CloudRain', color: '#1e40af' },
    95: { label: '뇌우 (천둥번개)', icon: 'CloudLightning', color: '#7c3aed' },
    96: { label: '우박을 동반한 뇌우', icon: 'CloudLightning', color: '#6d28d9' },
    99: { label: '강한 우박을 동반한 뇌우', icon: 'CloudLightning', color: '#5b21b6' },
  }
  return weatherMap[code] || { label: '알 수 없음', icon: 'Cloud', color: '#94a3b8' }
}

export function getAirQualityStatus(pm10, pm25) {
  if (!Number.isFinite(pm10) || !Number.isFinite(pm25)) {
    return { status: '정보 없음', badgeColor: '#64748b' }
  }
  if (pm10 > 150 || pm25 > 75) return { status: '매우 나쁨', badgeColor: '#ef4444' }
  if (pm10 > 80 || pm25 > 35) return { status: '나쁨', badgeColor: '#f97316' }
  if (pm10 > 30 || pm25 > 15) return { status: '보통', badgeColor: '#3b82f6' }
  return { status: '좋음', badgeColor: '#10b981' }
}

export function fetchWeatherData(lat, lon, signal) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Asia/Seoul',
    forecast_days: '7',
  })
  return requestJSON(`${WEATHER_ENDPOINT}?${params}`, signal)
}

export function fetchAirQualityData(lat, lon, signal) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'pm10,pm2_5,european_aqi',
    timezone: 'Asia/Seoul',
  })
  return requestJSON(`${AIR_ENDPOINT}?${params}`, signal)
}

export async function searchCities(query, signal) {
  const normalizedQuery = query.trim()
  if (normalizedQuery.length < 2) return []

  const params = new URLSearchParams({
    name: normalizedQuery,
    count: '5',
    language: 'ko',
    format: 'json',
  })
  const data = await requestJSON(`${GEOCODING_ENDPOINT}?${params}`, signal)
  return data.results || []
}
