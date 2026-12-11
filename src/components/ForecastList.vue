<script setup>
defineProps({ days: { type: Array, required: true } })
function formatDate(value) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`))
}
</script>
<template>
  <section aria-label="Прогноз по дням">
    <h2>Прогноз</h2>
    <div class="forecast">
      <article v-for="day in days" :key="day.date" class="card">
        <h3>{{ formatDate(day.date) }}</h3>
        <p>{{ day.icon }} {{ day.text }}</p>
        <p>Днём до {{ day.max }} °C</p>
        <p>Ночью до {{ day.min }} °C</p>
      </article>
    </div>
  </section>
</template>
