<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import CitySelector from './components/CitySelector.vue'
import CurrentWeather from './components/CurrentWeather.vue'
import ForecastList from './components/ForecastList.vue'
import { parseCities } from './utils/weather.js'
import { useWeather } from './composables/useWeather.js'

const cities = ref([])
const fields = ref(null)
const codes = ref({})
const selectedCity = ref('')
const mode = ref('demo')
const configLoading = ref(false)
const configError = ref('')
const city = computed(() => cities.value.find(item => item.name === selectedCity.value) ?? null)
const { data, loading, error, lastUpdated, loadWeather, reset } = useWeather()
watch([selectedCity, mode], reset)
async function readFile(name, text = false) {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${name}`)
  if (!response.ok) throw new Error('Не удалось загрузить список городов и настройки.')
  return text ? response.text() : response.json()
}
async function loadConfig() {
  configLoading.value = true
  configError.value = ''
  try {
    const [csv, apiFields, weatherCodes] = await Promise.all([
      readFile('cities.csv', true), readFile('api_fields.json'), readFile('weather_codes.json'),
    ])
    const list = parseCities(csv)
    if (!list.length || !Array.isArray(apiFields.current) || !Array.isArray(apiFields.daily) || !weatherCodes || Array.isArray(weatherCodes)) {
      throw new Error('Неверная структура настроек погоды.')
    }
    cities.value = list
    fields.value = apiFields
    codes.value = weatherCodes
  } catch (exception) { configError.value = exception.message || 'Ошибка чтения настроек.' }
  finally { configLoading.value = false }
}
function refresh() { return loadWeather(city.value, mode.value, fields.value, codes.value) }
onMounted(loadConfig)
</script>
<template>
  <main>
    <header>
      <p class="eyebrow">Практическая работа №15 · Vue 3 · Composition API</p>
      <h1>Weather Manager</h1>
      <p>Погода в выбранном городе и прогноз на три дня.</p>
    </header>
    <p v-if="configLoading" class="panel" role="status">Загрузка городов…</p>
    <section v-else-if="configError" class="panel" role="alert">
      <p class="error">{{ configError }}</p>
      <button type="button" @click="loadConfig">Повторить загрузку настроек</button>
    </section>
    <template v-else>
      <form class="panel controls" @submit.prevent="refresh">
        <CitySelector :cities="cities" :selected="selectedCity" :disabled="loading" @select="selectedCity = $event" />
        <label>Источник
          <select v-model="mode" :disabled="loading">
            <option value="demo">Демонстрационные данные</option>
            <option value="live">Open-Meteo — текущая погода</option>
          </select>
        </label>
        <button type="submit" :disabled="loading">{{ loading ? 'Загрузка…' : 'Загрузить погоду' }}</button>
      </form>
      <p v-if="loading" class="panel" role="status">Получаем прогноз…</p>
      <section v-else-if="error" class="panel" role="alert">
        <p class="error">{{ error }}</p>
        <button type="button" @click="refresh">Повторить загрузку</button>
      </section>
      <template v-else-if="data">
        <CurrentWeather :weather="data" />
        <ForecastList :days="data.days" />
        <p>Последнее успешное обновление: {{ lastUpdated }}</p>
        <button type="button" @click="refresh">Обновить прогноз</button>
      </template>
      <p v-else class="panel">Выбери город, источник и нажми «Загрузить погоду».</p>
    </template>
    <footer>Данные реального прогноза: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>.</footer>
  </main>
</template>
