# Практическая работа №15. Weather Manager

Отдельный проект Vue 3 на Composition API и script setup. Выбор города, текущая погода и прогноз на три дня. По умолчанию выбран безопасный для защиты демонстрационный источник; для реальных запросов нужно выбрать Open-Meteo.

## Запуск и сборка

Node.js ^22.18.0 либо >=24.12.0.

```bash
npm install
npm run dev
```

Открыть http://127.0.0.1:8015/. Для сборки `npm run build`; после остановки dev-сервера готовая версия открывается через `npm run preview`.

## Данные

Все исходные файлы сохранены в public/data:

- cities.csv — шесть городов с координатами и часовыми поясами, читается программно;
- api_fields.json — массивы current и daily для URL;
- weather_codes.json — текст погодного кода, для неизвестного кода предусмотрена нейтральная подпись;
- mock_forecast.json — неизменённый демонстрационный ответ за 16–18 сентября 2026 года.

Демонстрационные значения общие для всех городов: это пример структуры ответа, не фактическая погода выбранного города. На экране есть соответствующая пометка. В mock не задана единица скорости ветра, поэтому она не выдумывается. В реальном запросе явно задан wind_speed_unit=ms.

## Поток данных

`cities.csv → CitySelector → App → useWeather → URL/URLSearchParams → fetch → response.ok → JSON → normalizeForecast → CurrentWeather и ForecastList`.

useWeather хранит data, loading, error, lastUpdated и loadWeather. Повторный запуск во время запроса блокируется. Таймаут 12 секунд завершает зависший запрос. При смене города или источника старый результат скрывается, чтобы не показать погоду другого города под новым выбором.

## Реальный запрос

Пример URL для Москвы:

https://api.open-meteo.com/v1/forecast?latitude=55.7558&longitude=37.6176&timezone=Europe%2FMoscow&current=temperature_2m%2Cweather_code%2Cwind_speed_10m&daily=weather_code%2Ctemperature_2m_max%2Ctemperature_2m_min&forecast_days=3&wind_speed_unit=ms

Параметры latitude, longitude и timezone взяты из CSV. current и daily — из api_fields.json. forecast_days ограничивает ответ тремя днями. API-ключи не используются.

Используемая схема ответа:

```text
current: temperature_2m, weather_code, wind_speed_10m, time
current_units: wind_speed_10m
 daily: time[], weather_code[], temperature_2m_max[], temperature_2m_min[]
```

Обязательные числовые поля не могут быть null. Длины дневных массивов должны совпадать, температура min не должна превышать max. Отсутствие ожидаемых данных даёт error, а не исключение в шаблоне.

## Проверка Network

Выбрать город и Open-Meteo, нажать «Загрузить погоду». В Network должен быть GET api.open-meteo.com/v1/forecast с координатами выбранного города, current/daily из файла и статусом 200. Выбор другого города должен менять параметры. Если сеть недоступна, появится понятное сообщение; выбрать демонстрационный источник для продолжения защиты.

## Проверки

Список сценариев — docs/checks.md. При подготовке выполнен реальный запрос для Москвы: ответ 200, ожидаемые поля current/daily и три дня прогноза. Компонентные и модульные проверки проверили деморежим, сеть, неправильную структуру, отсутствие города и блокировку повторного запроса. Production build прошёл.

## Ограничения

Демонстрационный режим не требует внешнего API, но локальный сервер должен работать. Внешний прогноз зависит от доступности Open-Meteo. Время последнего обновления — время получения ответа в браузере, а время погоды берётся из current.time при наличии. Подпись неизвестного weather_code показывает его номер без выдуманного описания.

Документация: https://open-meteo.com/en/docs и https://vuejs.org/guide/reusability/composables.html. Источник прогноза указан также внизу приложения.
