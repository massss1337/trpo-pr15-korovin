<script setup>
defineProps({ cities: { type: Array, required: true }, selected: { type: String, required: true }, disabled: Boolean })
defineEmits(['select'])
</script>
<template>
  <label>Город
    <select :value="selected" :disabled="disabled" @change="$emit('select', $event.target.value)">
      <option value="">Выбери город</option>
      <option v-for="city in cities" :key="city.name" :value="city.name">{{ city.name }}</option>
    </select>
  </label>
</template>
