<template>
  <div class="settings-view">
    <div class="settings-header">
      <h1>Settings</h1>
      <p>Customize your workspace to match your workflow</p>
    </div>

    <div class="settings-content">
      <!-- Theme Customization -->
      <div class="settings-card glass">
        <div class="card-header">
          <Palette :size="24" />
          <div>
            <h3>Theme Customization</h3>
            <p>Choose colors and appearance that inspire you</p>
          </div>
        </div>

        <div class="card-content">
          <div class="setting-group">
            <label>Preset Themes</label>
            <div class="theme-grid">
              <button
                v-for="theme in presetThemes"
                :key="theme.value"
                class="theme-card"
                :class="{ active: themeStore.color === theme.value }"
                @click="themeStore.setThemeColor(theme.value)"
              >
                <div class="theme-preview" :style="{ background: theme.gradient }">
                  <Check v-if="themeStore.color === theme.value" :size="32" color="white" />
                </div>
                <div class="theme-info">
                  <span class="theme-name">{{ theme.name }}</span>
                  <span class="theme-desc">{{ theme.description }}</span>
                </div>
              </button>
            </div>
          </div>

          <div class="setting-group">
            <label>Custom Theme Color</label>
            <div class="color-picker-container">
              <div class="color-preview" :style="{ background: themeStore.customColor }">
                <input
                  type="color"
                  :value="themeStore.customColor"
                  @input="handleCustomColor"
                  class="color-input"
                />
              </div>
              <div class="color-info">
                <span class="color-label">Click to choose your color</span>
                <span class="color-value">{{ themeStore.customColor }}</span>
              </div>
              <n-button
                v-if="themeStore.color === 'custom'"
                type="primary"
                @click="applyCustomColor"
              >
                Apply
              </n-button>
            </div>
          </div>

          <div class="setting-group">
            <label>Real-time Preview</label>
            <div class="preview-window glass">
              <div class="preview-toolbar" :style="{ background: themeStore.primaryColor }">
                <div class="preview-dot"></div>
                <div class="preview-dot"></div>
                <div class="preview-dot"></div>
              </div>
              <div class="preview-content">
                <div class="preview-card">
                  <div class="preview-title">Sample Task Card</div>
                  <div class="preview-text">This is how your tasks will look</div>
                  <n-button :type="'primary'" size="small">Action</n-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Visual Preferences -->
      <div class="settings-card glass">
        <div class="card-header">
          <Eye :size="24" />
          <div>
            <h3>Visual Preferences</h3>
            <p>Adjust layout and visual elements</p>
          </div>
        </div>

        <div class="card-content">
          <div class="setting-group">
            <label>Layout Density</label>
            <div class="density-options">
              <button
                v-for="density in densityOptions"
                :key="density.value"
                class="density-card"
                :class="{ active: themeStore.density === density.value }"
                @click="themeStore.setDensity(density.value)"
              >
                <component :is="density.icon" :size="32" />
                <span class="density-name">{{ density.name }}</span>
                <span class="density-desc">{{ density.description }}</span>
                <div class="density-preview">
                  <div
                    v-for="i in 3"
                    :key="i"
                    class="preview-line"
                    :style="{ height: density.lineHeight }"
                  ></div>
                </div>
              </button>
            </div>
          </div>

          <div class="setting-group">
            <label>Font Style</label>
            <n-radio-group v-model:value="fontStyle">
              <n-space vertical>
                <n-radio value="system">
                  <div class="font-option">
                    <span style="font-family: -apple-system, sans-serif">System Font</span>
                    <small>Default system font for optimal readability</small>
                  </div>
                </n-radio>
                <n-radio value="mono">
                  <div class="font-option">
                    <span style="font-family: monospace">Monospace Font</span>
                    <small>Fixed-width font for technical content</small>
                  </div>
                </n-radio>
              </n-space>
            </n-radio-group>
          </div>

          <div class="setting-group">
            <label>Icon Style</label>
            <n-radio-group v-model:value="iconStyle">
              <n-space>
                <n-radio value="line">Linear</n-radio>
                <n-radio value="fill">Filled</n-radio>
                <n-radio value="duo">Duotone</n-radio>
              </n-space>
            </n-radio-group>
          </div>

          <div class="setting-group">
            <label>Animation Intensity</label>
            <div class="animation-control">
              <n-slider
                v-model:value="animationValue"
                :step="50"
                :marks="animationMarks"
                @update:value="handleAnimationChange"
              />
              <div class="animation-demo">
                <div class="demo-box" :class="`animation-${animationValue}`">
                  <Zap :size="24" />
                </div>
                <span>Preview animation</span>
              </div>
            </div>
          </div>

          <div class="setting-group">
            <label>Dark Mode</label>
            <n-switch
              v-model:value="themeStore.darkMode"
              size="large"
              @update:value="themeStore.toggleDarkMode"
            >
              <template #checked>
                <Moon :size="16" />
              </template>
              <template #unchecked>
                <Sun :size="16" />
              </template>
            </n-switch>
          </div>
        </div>
      </div>

      <!-- Functionality Customization -->
      <div class="settings-card glass">
        <div class="card-header">
          <Sliders :size="24" />
          <div>
            <h3>Functionality</h3>
            <p>Configure features and behavior</p>
          </div>
        </div>

        <div class="card-content">
          <div class="setting-group">
            <label>Default View</label>
            <n-select
              v-model:value="defaultView"
              :options="viewOptions"
              placeholder="Select default view"
            />
          </div>

          <div class="setting-group">
            <label>Smart Suggestions</label>
            <div class="toggle-setting">
              <div>
                <span>Enable AI-powered suggestions</span>
                <small>Get intelligent recommendations based on your work patterns</small>
              </div>
              <n-switch v-model:value="smartSuggestions" />
            </div>
          </div>

          <div class="setting-group">
            <label>Keyboard Shortcuts</label>
            <div class="shortcuts-list">
              <div class="shortcut-item">
                <span>Quick Add Task</span>
                <n-tag>⌘ + N</n-tag>
              </div>
              <div class="shortcut-item">
                <span>Search</span>
                <n-tag>⌘ + K</n-tag>
              </div>
              <div class="shortcut-item">
                <span>Toggle Sidebar</span>
                <n-tag>⌘ + B</n-tag>
              </div>
            </div>
            <n-button text type="primary">
              Customize Shortcuts
            </n-button>
          </div>

          <div class="setting-group">
            <label>Notifications</label>
            <n-space vertical>
              <n-checkbox v-model:checked="notifications.tasks">
                Task reminders
              </n-checkbox>
              <n-checkbox v-model:checked="notifications.mentions">
                Mentions and comments
              </n-checkbox>
              <n-checkbox v-model:checked="notifications.updates">
                Project updates
              </n-checkbox>
            </n-space>
          </div>
        </div>
      </div>

      <!-- Data Management -->
      <div class="settings-card glass">
        <div class="card-header">
          <Database :size="24" />
          <div>
            <h3>Data Management</h3>
            <p>Import, export, and manage your data</p>
          </div>
        </div>

        <div class="card-content">
          <div class="setting-group">
            <label>Export Settings</label>
            <n-space>
              <n-button @click="exportSettings">
                <template #icon>
                  <Download :size="16" />
                </template>
                Export Settings
              </n-button>
              <n-button @click="importSettings">
                <template #icon>
                  <Upload :size="16" />
                </template>
                Import Settings
              </n-button>
            </n-space>
          </div>

          <div class="setting-group">
            <label>Data Backup</label>
            <div class="backup-info">
              <div class="backup-status">
                <CheckCircle2 :size="20" color="#34c759" />
                <div>
                  <span>Last backup: Today at 2:30 PM</span>
                  <small>All your data is safely backed up</small>
                </div>
              </div>
              <n-button type="primary">
                Backup Now
              </n-button>
            </div>
          </div>

          <div class="setting-group">
            <label>Workspace</label>
            <n-select
              v-model:value="currentWorkspace"
              :options="workspaceOptions"
              placeholder="Select workspace"
            />
            <n-button text type="primary">
              <template #icon>
                <Plus :size="16" />
              </template>
              Create New Workspace
            </n-button>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="settings-card glass danger-zone">
        <div class="card-header">
          <AlertTriangle :size="24" />
          <div>
            <h3>Danger Zone</h3>
            <p>Irreversible actions</p>
          </div>
        </div>

        <div class="card-content">
          <div class="danger-action">
            <div>
              <span>Reset All Settings</span>
              <small>Restore default settings and preferences</small>
            </div>
            <n-button type="error" ghost>
              Reset Settings
            </n-button>
          </div>

          <div class="danger-action">
            <div>
              <span>Clear All Data</span>
              <small>Permanently delete all tasks and data</small>
            </div>
            <n-button type="error">
              Clear Data
            </n-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useThemeStore } from '@/stores/theme'
import {
  Palette,
  Eye,
  Sliders,
  Database,
  AlertTriangle,
  Check,
  Sun,
  Moon,
  Zap,
  Download,
  Upload,
  CheckCircle2,
  Plus,
  Minimize2,
  Maximize2,
  Square
} from 'lucide-vue-next'

const themeStore = useThemeStore()

// State
const fontStyle = ref('system')
const iconStyle = ref('line')
const animationValue = ref(50)
const defaultView = ref('kanban')
const smartSuggestions = ref(true)
const currentWorkspace = ref('personal')

const notifications = ref({
  tasks: true,
  mentions: true,
  updates: false
})

// Options
const presetThemes = [
  {
    name: 'Blue',
    value: 'blue',
    description: 'Professional & Calm',
    gradient: 'linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)'
  },
  {
    name: 'Green',
    value: 'green',
    description: 'Natural & Balanced',
    gradient: 'linear-gradient(135deg, #34c759 0%, #63e6a0 100%)'
  },
  {
    name: 'Purple',
    value: 'purple',
    description: 'Creative & Inspiring',
    gradient: 'linear-gradient(135deg, #af52de 0%, #bf5af2 100%)'
  }
]

const densityOptions = [
  {
    name: 'Compact',
    value: 'compact',
    description: 'High information density',
    icon: Minimize2,
    lineHeight: '8px'
  },
  {
    name: 'Comfortable',
    value: 'comfortable',
    description: 'Balanced layout',
    icon: Square,
    lineHeight: '12px'
  },
  {
    name: 'Spacious',
    value: 'spacious',
    description: 'Relaxed spacing',
    icon: Maximize2,
    lineHeight: '16px'
  }
]

const animationMarks = {
  0: 'Off',
  50: 'Normal',
  100: 'Rich'
}

const viewOptions = [
  { label: 'Kanban Board', value: 'kanban' },
  { label: 'List View', value: 'list' },
  { label: 'Calendar', value: 'calendar' },
  { label: 'Timeline', value: 'timeline' }
]

const workspaceOptions = [
  { label: 'Personal', value: 'personal' },
  { label: 'Work', value: 'work' },
  { label: 'Side Projects', value: 'side' }
]

// Methods
function handleCustomColor(event: Event) {
  const target = event.target as HTMLInputElement
  themeStore.setCustomColor(target.value)
}

function applyCustomColor() {
  themeStore.setThemeColor('custom')
}

function handleAnimationChange(value: number) {
  themeStore.setAnimationIntensity(value as 0 | 50 | 100)
}

function exportSettings() {
  const settings = {
    theme: {
      color: themeStore.color,
      customColor: themeStore.customColor,
      density: themeStore.density,
      animationIntensity: themeStore.animationIntensity,
      darkMode: themeStore.darkMode
    },
    preferences: {
      fontStyle: fontStyle.value,
      iconStyle: iconStyle.value,
      defaultView: defaultView.value,
      smartSuggestions: smartSuggestions.value,
      notifications: notifications.value
    }
  }
  
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'taskflow-settings.json'
  a.click()
  URL.revokeObjectURL(url)
}

function importSettings() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'application/json'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const settings = JSON.parse(event.target?.result as string)
          // Apply imported settings
          console.log('Imported settings:', settings)
        } catch (error) {
          console.error('Failed to import settings:', error)
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}
</script>

<style scoped>
.settings-view {
  min-height: 100vh;
  background: var(--color-background);
  padding: var(--spacing-2xl);
}

.settings-header {
  margin-bottom: var(--spacing-2xl);
}

.settings-header h1 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-primary, #007aff), var(--color-primary-blue-light, #5ac8fa));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.settings-header p {
  margin: 0;
  font-size: 1.125rem;
  color: var(--color-text-secondary);
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
  max-width: 1200px;
}

.settings-card {
  border-radius: var(--radius-xl);
  padding: var(--spacing-xl);
  border: 1px solid var(--color-border);
}

.settings-card.danger-zone {
  border-color: var(--color-error);
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}

.card-header h3 {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.card-header p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xl);
}

.setting-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.setting-group > label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-lg);
}

.theme-card {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border: 2px solid transparent;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
}

.theme-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.theme-card.active {
  border-color: var(--color-primary, #007aff);
}

.theme-preview {
  aspect-ratio: 16/9;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.theme-name {
  font-weight: 600;
  font-size: 1rem;
}

.theme-desc {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.color-picker-container {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.color-preview {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  cursor: pointer;
  box-shadow: var(--shadow-md);
}

.color-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.color-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.color-label {
  font-weight: 500;
}

.color-value {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.preview-window {
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.preview-toolbar {
  padding: var(--spacing-md);
  display: flex;
  gap: var(--spacing-xs);
}

.preview-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
}

.preview-content {
  padding: var(--spacing-xl);
  background: var(--color-surface);
}

.preview-card {
  padding: var(--spacing-lg);
  border-radius: var(--radius-md);
  background: var(--color-background);
  border: 1px solid var(--color-border);
}

.preview-title {
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
}

.preview-text {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-md);
}

.density-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--spacing-lg);
}

.density-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-xl) var(--spacing-lg);
  border: 2px solid transparent;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
  text-align: center;
}

.density-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.density-card.active {
  border-color: var(--color-primary, #007aff);
}

.density-name {
  font-weight: 600;
  font-size: 1rem;
}

.density-desc {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.density-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  margin-top: var(--spacing-sm);
}

.preview-line {
  width: 100%;
  background: var(--color-border);
  border-radius: 2px;
}

.font-option {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.font-option span {
  font-size: 1rem;
  font-weight: 500;
}

.font-option small {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.animation-control {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.animation-demo {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.demo-box {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  background: var(--color-primary, #007aff);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.demo-box.animation-0 {
  transition: none;
}

.demo-box.animation-50 {
  transition: all 300ms ease;
  animation: pulse-normal 2s infinite;
}

.demo-box.animation-100 {
  transition: all 500ms ease;
  animation: pulse-rich 2s infinite;
}

@keyframes pulse-normal {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes pulse-rich {
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.1) rotate(5deg); }
}

.toggle-setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.toggle-setting > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toggle-setting span {
  font-weight: 500;
}

.toggle-setting small {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.shortcuts-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.shortcut-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.backup-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.backup-status {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.backup-status > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.backup-status span {
  font-weight: 500;
}

.backup-status small {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}

.danger-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: rgba(255, 59, 48, 0.05);
  border: 1px solid rgba(255, 59, 48, 0.2);
}

.danger-action > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.danger-action span {
  font-weight: 500;
  color: var(--color-error);
}

.danger-action small {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
}
</style>
