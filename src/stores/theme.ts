import { defineStore } from "pinia"
import { ref, computed } from "vue"

export type ThemeColor = "blue" | "green" | "purple" | "custom"
export type LayoutDensity = "compact" | "comfortable" | "spacious"
export type AnimationIntensity = 0 | 50 | 100

export interface ThemeState {
  color: ThemeColor
  customColor: string
  density: LayoutDensity
  animationIntensity: AnimationIntensity
  darkMode: boolean
}

export const useThemeStore = defineStore("theme", () => {
  // State
  const color = ref<ThemeColor>("blue")
  const customColor = ref<string>("#007aff")
  const density = ref<LayoutDensity>("comfortable")
  const animationIntensity = ref<AnimationIntensity>(50)
  const darkMode = ref<boolean>(false)

  // Computed
  const primaryColor = computed(() => {
    if (color.value === "custom") {
      return customColor.value
    }
    const colors = {
      blue: "#007aff",
      green: "#34c759",
      purple: "#af52de",
    }
    return colors[color.value]
  })

  const densitySpacing = computed(() => {
    const spacings = {
      compact: {
        padding: "0.5rem",
        gap: "0.5rem",
        radius: "0.5rem",
      },
      comfortable: {
        padding: "1rem",
        gap: "1rem",
        radius: "0.75rem",
      },
      spacious: {
        padding: "1.5rem",
        gap: "1.5rem",
        radius: "1rem",
      },
    }
    return spacings[density.value]
  })

  const animationDuration = computed(() => {
    if (animationIntensity.value === 0) return "0ms"
    if (animationIntensity.value === 50) return "300ms"
    return "500ms"
  })

  // Actions
  function setThemeColor(newColor: ThemeColor) {
    color.value = newColor
    applyTheme()
  }

  function setCustomColor(newColor: string) {
    customColor.value = newColor
    if (color.value === "custom") {
      applyTheme()
    }
  }

  function setDensity(newDensity: LayoutDensity) {
    density.value = newDensity
    applyTheme()
  }

  function setAnimationIntensity(intensity: AnimationIntensity) {
    animationIntensity.value = intensity
    applyTheme()
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    applyTheme()
  }

  function applyTheme() {
    const root = document.documentElement

    // Apply primary color
    root.style.setProperty("--color-primary", primaryColor.value)

    // Apply density
    root.style.setProperty("--spacing-unit", densitySpacing.value.padding)
    root.style.setProperty("--gap-unit", densitySpacing.value.gap)
    root.style.setProperty("--radius-unit", densitySpacing.value.radius)

    // Apply animation duration
    root.style.setProperty("--animation-duration", animationDuration.value)

    // Apply dark mode
    if (darkMode.value) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }

    // Save to localStorage
    localStorage.setItem(
      "theme",
      JSON.stringify({
        color: color.value,
        customColor: customColor.value,
        density: density.value,
        animationIntensity: animationIntensity.value,
        darkMode: darkMode.value,
      }),
    )
  }

  function loadTheme() {
    const saved = localStorage.getItem("theme")
    if (saved) {
      try {
        const theme = JSON.parse(saved) as ThemeState
        color.value = theme.color
        customColor.value = theme.customColor
        density.value = theme.density
        animationIntensity.value = theme.animationIntensity
        darkMode.value = theme.darkMode
        applyTheme()
      } catch (e) {
        console.error("Failed to load theme:", e)
      }
    } else {
      // Check system preference for dark mode
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      darkMode.value = prefersDark
      applyTheme()
    }
  }

  // Initialize theme on store creation
  loadTheme()

  return {
    // State
    color,
    customColor,
    density,
    animationIntensity,
    darkMode,
    // Computed
    primaryColor,
    densitySpacing,
    animationDuration,
    // Actions
    setThemeColor,
    setCustomColor,
    setDensity,
    setAnimationIntensity,
    toggleDarkMode,
    applyTheme,
    loadTheme,
  }
})
