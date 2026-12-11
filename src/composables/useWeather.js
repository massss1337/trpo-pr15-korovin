import { ref } from 'vue'
import { buildWeatherUrl, normalizeForecast } from '../utils/weather.js'

export function useWeather() {
  const data = ref(null)
  const loading = ref(false)
  const error = ref('')
  const lastUpdated = ref('')
  const requestUrl = ref('')

  function reset() { data.value = null; error.value = ''; requestUrl.value = '' }
  async function loadWeather(city, mode, fields, codes) {
    if (loading.value) return
    reset()
    if (!city) { error.value = 'Выбери город перед загрузкой погоды.'; return }
    loading.value = true
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const demo = mode === 'demo'
      const url = demo ? `${import.meta.env.BASE_URL}data/mock_forecast.json` : buildWeatherUrl(city, fields)
      requestUrl.value = url
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) throw new Error(`Не удалось получить прогноз (HTTP ${response.status}).`)
      const raw = await response.json()
      data.value = normalizeForecast(raw, city, codes, demo)
      lastUpdated.value = new Date().toLocaleString('ru-RU')
    } catch (exception) {
      if (exception.name === 'AbortError') error.value = 'Сервис не ответил вовремя. Повтори загрузку или выбери деморежим.'
      else if (exception instanceof TypeError) error.value = 'Нет связи с сервисом погоды. Проверь интернет или выбери деморежим.'
      else error.value = exception.message || 'Не удалось прочитать ответ сервиса.'
    } finally { clearTimeout(timeout); loading.value = false }
  }
  return { data, loading, error, lastUpdated, requestUrl, loadWeather, reset }
}
