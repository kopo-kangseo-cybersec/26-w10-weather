import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  fetchWeatherData,
  getAirQualityStatus,
  getWeatherInfo,
  searchCities,
} from './weather.js'

test('maps common WMO weather codes to Korean labels', () => {
  assert.equal(getWeatherInfo(0).label, '맑음')
  assert.equal(getWeatherInfo(95).label, '뇌우 (천둥번개)')
})

test('applies Korean PM10 and PM2.5 grade thresholds', () => {
  assert.equal(getAirQualityStatus(30, 15).status, '좋음')
  assert.equal(getAirQualityStatus(31, 15).status, '보통')
  assert.equal(getAirQualityStatus(81, 10).status, '나쁨')
  assert.equal(getAirQualityStatus(20, 76).status, '매우 나쁨')
  assert.equal(getAirQualityStatus(null, 10).status, '정보 없음')
})

test('weather requests use HTTPS Open-Meteo endpoints', async (context) => {
  let requestedUrl
  context.mock.method(globalThis, 'fetch', async (url) => {
    requestedUrl = url
    return new Response('{"current":{"temperature_2m":18}}', { status: 200 })
  })

  const data = await fetchWeatherData(37.5, 126.9)
  const url = new URL(requestedUrl)
  assert.equal(url.protocol, 'https:')
  assert.equal(url.hostname, 'api.open-meteo.com')
  assert.equal(url.searchParams.get('forecast_days'), '7')
  assert.equal(data.current.temperature_2m, 18)
})

test('city lookup avoids requests for queries shorter than two characters', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Unexpected request')
  })
  assert.deepEqual(await searchCities('s'), [])
})
