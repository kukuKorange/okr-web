import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const darkMode = ref(localStorage.getItem('dark_mode') === 'true')

  function toggleDark() {
    darkMode.value = !darkMode.value
    localStorage.setItem('dark_mode', String(darkMode.value))
    document.documentElement.classList.toggle('dark', darkMode.value)
  }

  function initTheme() {
    if (darkMode.value) {
      document.documentElement.classList.add('dark')
    }
  }

  return { darkMode, toggleDark, initTheme }
})
