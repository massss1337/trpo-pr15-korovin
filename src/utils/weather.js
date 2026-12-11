export function parseCities(csv) {
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  const header = lines.shift().split(';')
  if (header.join(';') !== 'name;latitude;longitude;timezone') throw new Error('Неверные столбцы списка городов.')
  return lines.filter(Boolean).map(line => {
    const [name, latitudeText, longitudeText, timezone] = line.split(';')
    const latitude = Number(latitudeText)
    const longitude = Number(longitudeText)
    if (!name || !timezone || !latitudeText || !longitudeText || !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new Error('Неверные координаты города.')
    return { name, latitude, longitude, timezone }
  })
}

export function buildWeatherUrl(city, fields) {
  if (!city) throw new Error('Выбери город перед загрузкой погоды.')
  if (!Array.isArray(fields?.current) || !Array.isArray(fields?.daily)) throw new Error('Неверный список полей погоды.')
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(city.latitude))
  url.searchParams.set('longitude', String(city.longitude))
  url.searchParams.set('timezone', city.timezone)
  url.searchParams.set('current', fields.current.join(','))
  url.searchParams.set('daily', fields.daily.join(','))
  url.searchParams.set('forecast_days', '3')
  url.searchParams.set('wind_speed_unit', 'ms')
  return url.toString()
}

export function weatherLabel(code, codes) {
  const icons = { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 61: '🌧️' }
  return { text: codes[String(code)] ?? `Код погоды ${code}`, icon: icons[code] ?? '🌦️' }
}

export function normalizeForecast(raw, city, codes, demo = false) {
  const current = raw?.current
  const daily = raw?.daily
  const numeric = value => typeof value === 'number' && Number.isFinite(value)
  if (!current || !daily || ![current.temperature_2m, current.weather_code, current.wind_speed_10m].every(numeric)) {
    throw new Error('В ответе отсутствуют корректные данные текущей погоды.')
  }
  const keys = ['time', 'weather_code', 'temperature_2m_max', 'temperature_2m_min']
  if (!keys.every(key => Array.isArray(daily[key])) || daily.time.length === 0 ||
    !keys.every(key => daily[key].length === daily.time.length)) throw new Error('Неверная структура прогноза.')
  const days = daily.time.map((date, index) => {
    const max = daily.temperature_2m_max[index]
    const min = daily.temperature_2m_min[index]
    const code = daily.weather_code[index]
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      ![max, min, code].every(numeric) || min > max) throw new Error('В прогнозе есть некорректный день.')
    return { date, max, min, ...weatherLabel(code, codes) }
  })
  return {
    city: city.name,
    timezone: city.timezone,
    demo,
    temperature: current.temperature_2m,
    wind: current.wind_speed_10m,
    windUnit: demo ? '' : (raw.current_units?.wind_speed_10m ?? 'м/с'),
    observedAt: current.time ?? '',
    current: weatherLabel(current.weather_code, codes),
    days,
  }
}
