<script setup>
defineProps({ weather: { type: Object, required: true } })
</script>
<template>
  <section class="panel current-weather">
    <h2>{{ weather.city }}</h2>
    <p class="temperature">{{ weather.current.icon }} {{ weather.temperature }} °C</p>
    <p>{{ weather.current.text }}</p>
    <p>Ветер: {{ weather.wind }} {{ weather.windUnit }}</p>
    <p v-if="weather.observedAt">Время погоды: {{ weather.observedAt.replace('T', ' ') }}</p>
    <p>Часовой пояс: {{ weather.timezone }}</p>
    <p v-if="weather.demo" class="demo-note">Демонстрационные данные из файла, а не текущая погода выбранного города.
      Единица скорости ветра в исходном демофайле не задана.</p>
  </section>
</template>
