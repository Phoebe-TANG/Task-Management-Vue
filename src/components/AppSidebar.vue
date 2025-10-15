<template>
  <aside class="sidebar glass">
    <div class="sidebar-header">
      <div class="logo">
        <LayoutDashboard :size="24" />
        <span class="logo-text">TaskFlow</span>
      </div>
    </div>

    <nav class="sidebar-nav">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: $route.path === item.path }"
      >
        <component :is="item.icon" :size="20" />
        <span>{{ item.label }}</span>
      </router-link>
    </nav>

    <div class="sidebar-footer">
      <button class="theme-toggle" @click="themeStore.toggleDarkMode()">
        <component :is="themeStore.darkMode ? Sun : Moon" :size="20" />
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { LayoutDashboard, Kanban, Clock, BarChart3, Settings, Sun, Moon } from 'lucide-vue-next'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

const navItems = [
  { path: '/', label: 'Kanban', icon: Kanban },
  { path: '/timeline', label: 'Timeline', icon: Clock },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings }
]
</script>

<style scoped>
.sidebar {
  width: 240px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--color-border);
  padding: var(--spacing-lg);
}

.sidebar-header {
  margin-bottom: var(--spacing-xl);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  color: var(--color-text-primary);
  font-size: 1.25rem;
  font-weight: 600;
}

.logo-text {
  background: linear-gradient(135deg, var(--color-primary, #007aff), var(--color-primary-blue-light, #5ac8fa));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: all var(--animation-duration, 300ms) ease;
  font-weight: 500;
}

.nav-item:hover {
  background: var(--color-surface);
  color: var(--color-text-primary);
}

.nav-item.active {
  background: var(--color-primary, #007aff);
  color: white;
}

.sidebar-footer {
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--color-border);
}

.theme-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-md);
  border: none;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
}

.theme-toggle:hover {
  background: var(--color-surface-elevated);
  transform: scale(1.05);
}
</style>
