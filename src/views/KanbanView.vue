<template>
  <div class="kanban-view">
    <!-- Top Toolbar -->
    <div class="toolbar glass">
      <div class="toolbar-left">
        <n-select
          v-model:value="selectedProject"
          :options="projectOptions"
          class="project-select"
          placeholder="Select Project"
        />
        <n-button type="primary" @click="showAddTask = true">
          <template #icon>
            <Plus :size="18" />
          </template>
          Add Task
        </n-button>
      </div>

      <div class="toolbar-center">
        <n-button-group>
          <n-button
            v-for="view in viewOptions"
            :key="view.value"
            :type="currentView === view.value ? 'primary' : 'default'"
            @click="currentView = view.value"
          >
            <component :is="view.icon" :size="18" />
          </n-button>
        </n-button-group>
      </div>

      <div class="toolbar-right">
        <n-button @click="showFilters = !showFilters">
          <template #icon>
            <Filter :size="18" />
          </template>
          Filter
        </n-button>
        <n-button @click="showPersonalization = !showPersonalization">
          <template #icon>
            <Settings :size="18" />
          </template>
        </n-button>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="kanban-content">
      <!-- Kanban Board -->
      <div
        class="board-container"
        :class="{ 'with-sidebar': showPersonalization }"
      >
        <div
          v-for="column in columns"
          :key="column.status"
          class="kanban-column glass"
        >
          <div class="column-header">
            <div class="column-title">
              <component :is="column.icon" :size="20" :color="column.color" />
              <span>{{ column.label }}</span>
              <n-badge :value="getTasksByStatus(column.status).length" />
            </div>
            <n-button text @click="toggleColumn(column.status)">
              <component
                :is="expandedColumns[column.status] ? ChevronUp : ChevronDown"
                :size="18"
              />
            </n-button>
          </div>

          <transition name="expand">
            <div v-show="expandedColumns[column.status]" class="column-content">
              <div class="progress-ring">
                <n-progress
                  type="circle"
                  :percentage="getColumnProgress(column.status)"
                  :stroke-width="8"
                  :color="column.color"
                  :show-indicator="false"
                  style="width: 60px"
                />
                <span class="progress-text">{{
                  getTasksByStatus(column.status).length
                }}</span>
              </div>
              <!-- todooooooo
              <draggable
                v-model="tasksByStatus[column.status]"
                :group="{ name: 'tasks' }"
                item-key="id"
                class="task-list"
                @change="handleTaskMove"
              >
                <template #item="{ element }">
                  <TaskCard :task="element" @click="selectTask(element.id)" />
                </template>
              </draggable> -->
            </div>
          </transition>
        </div>
      </div>

      <!-- Personalization Sidebar -->
      <transition name="slide">
        <div v-if="showPersonalization" class="personalization-panel glass">
          <div class="panel-header">
            <h3>Personalization</h3>
            <n-button text @click="showPersonalization = false">
              <X :size="20" />
            </n-button>
          </div>

          <div class="panel-content">
            <!-- Theme Color Selection -->
            <div class="setting-section">
              <h4>Theme Color</h4>
              <div class="theme-colors">
                <button
                  v-for="theme in themeColors"
                  :key="theme.value"
                  class="theme-color-btn"
                  :class="{ active: themeStore.color === theme.value }"
                  :style="{ background: theme.color }"
                  @click="themeStore.setThemeColor(theme.value)"
                >
                  <Check
                    v-if="themeStore.color === theme.value"
                    :size="20"
                    color="white"
                  />
                </button>
              </div>

              <div class="custom-color">
                <label>Custom Color</label>
                <input
                  type="color"
                  :value="themeStore.customColor"
                  @input="handleCustomColor"
                  class="color-picker"
                />
              </div>
            </div>

            <!-- Layout Density -->
            <div class="setting-section">
              <h4>Layout Density</h4>
              <n-radio-group
                v-model:value="themeStore.density"
                @update:value="themeStore.setDensity"
              >
                <n-space vertical>
                  <n-radio value="compact">
                    <div class="density-option">
                      <span>Compact</span>
                      <small>High information density</small>
                    </div>
                  </n-radio>
                  <n-radio value="comfortable">
                    <div class="density-option">
                      <span>Comfortable</span>
                      <small>Balanced layout</small>
                    </div>
                  </n-radio>
                  <n-radio value="spacious">
                    <div class="density-option">
                      <span>Spacious</span>
                      <small>Relaxed spacing</small>
                    </div>
                  </n-radio>
                </n-space>
              </n-radio-group>
            </div>

            <!-- Animation Intensity -->
            <div class="setting-section">
              <h4>Animation Intensity</h4>
              <n-slider
                v-model:value="animationValue"
                :step="50"
                :marks="{ 0: 'Off', 50: 'Normal', 100: 'Rich' }"
                @update:value="handleAnimationChange"
              />
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Floating Pomodoro Button -->
    <button class="pomodoro-fab glass" @click="showPomodoro = true">
      <Timer :size="24" />
    </button>

    <!-- Smart Suggestions Card -->
    <transition name="fade">
      <div v-if="showSuggestions" class="suggestions-card glass">
        <div class="suggestions-header">
          <Lightbulb :size="20" />
          <span>Smart Suggestion</span>
          <n-button text @click="showSuggestions = false">
            <X :size="16" />
          </n-button>
        </div>
        <p>
          You usually work best on Wednesdays. Consider scheduling important
          tasks for tomorrow.
        </p>
      </div>
    </transition>

    <!-- Task Detail Modal -->
    <TaskDetailModal
      v-model:visible="showTaskDetail"
      :task-id="taskStore.selectedTaskId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { useTaskStore } from '@/stores/tasks';
import { useThemeStore } from '@/stores/theme';
import draggable from 'vuedraggable';
import {
  Plus,
  Filter,
  Settings,
  Kanban,
  List,
  Calendar,
  Clock,
  ChevronUp,
  ChevronDown,
  X,
  Check,
  Timer,
  Lightbulb,
  Circle,
  CircleDot,
  Eye,
  CheckCircle2,
} from 'lucide-vue-next';
import TaskCard from '@/components/TaskCard.vue';
import TaskDetailModal from '@/components/TaskDetailModal.vue';

const taskStore = useTaskStore();
const themeStore = useThemeStore();

// State
const selectedProject = ref('all');
const currentView = ref('kanban');
const showFilters = ref(false);
const showPersonalization = ref(false);
const showAddTask = ref(false);
const showPomodoro = ref(false);
const showSuggestions = ref(true);
const showTaskDetail = ref(false);
const animationValue = ref(50);

const expandedColumns = reactive({
  todo: true,
  'in-progress': true,
  review: true,
  done: true,
});

// Options
const projectOptions = [
  { label: 'All Projects', value: 'all' },
  { label: 'Design System', value: 'design' },
  { label: 'Backend API', value: 'backend' },
  { label: 'Mobile App', value: 'mobile' },
];

const viewOptions = [
  { label: 'Kanban', value: 'kanban', icon: Kanban },
  { label: 'List', value: 'list', icon: List },
  { label: 'Calendar', value: 'calendar', icon: Calendar },
  { label: 'Timeline', value: 'timeline', icon: Clock },
];

const columns = [
  { status: 'todo', label: 'To Do', icon: Circle, color: '#8e8e93' },
  {
    status: 'in-progress',
    label: 'In Progress',
    icon: CircleDot,
    color: '#007aff',
  },
  { status: 'review', label: 'Review', icon: Eye, color: '#ff9500' },
  { status: 'done', label: 'Done', icon: CheckCircle2, color: '#34c759' },
];

const themeColors = [
  { label: 'Blue', value: 'blue', color: '#007aff' },
  { label: 'Green', value: 'green', color: '#34c759' },
  { label: 'Purple', value: 'purple', color: '#af52de' },
];

// Computed
const tasksByStatus = computed(() => taskStore.tasksByStatus);

// Methods
function getTasksByStatus(status: string) {
  return tasksByStatus.value[status as keyof typeof tasksByStatus.value] || [];
}

function getColumnProgress(status: string) {
  const tasks = getTasksByStatus(status);
  if (tasks.length === 0) return 0;
  const completed = tasks.filter((t) =>
    t.checklist.every((c) => c.completed)
  ).length;
  return Math.round((completed / tasks.length) * 100);
}

function toggleColumn(status: string) {
  expandedColumns[status as keyof typeof expandedColumns] =
    !expandedColumns[status as keyof typeof expandedColumns];
}

function selectTask(id: string) {
  taskStore.selectTask(id);
  showTaskDetail.value = true;
}

function handleTaskMove(event: any) {
  // Handle drag and drop task status update
  console.log('Task moved:', event);
}

function handleCustomColor(event: Event) {
  const target = event.target as HTMLInputElement;
  themeStore.setCustomColor(target.value);
  themeStore.setThemeColor('custom');
}

function handleAnimationChange(value: number) {
  themeStore.setAnimationIntensity(value as 0 | 50 | 100);
}
</script>

<style scoped>
.kanban-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-background);
  position: relative;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  gap: var(--spacing-lg);
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.project-select {
  min-width: 200px;
}

.kanban-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.board-container {
  flex: 1;
  display: flex;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  overflow-x: auto;
  transition: all var(--animation-duration, 300ms) ease;
}

.board-container.with-sidebar {
  margin-right: 320px;
}

.kanban-column {
  flex: 1;
  min-width: 300px;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  height: fit-content;
  max-height: calc(100vh - 180px);
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.column-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-weight: 600;
  color: var(--color-text-primary);
}

.column-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  overflow-y: auto;
}

.progress-ring {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-md);
}

.progress-text {
  position: absolute;
  font-weight: 600;
  color: var(--color-text-primary);
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  min-height: 100px;
}

.personalization-panel {
  position: fixed;
  right: 0;
  top: 0;
  width: 320px;
  height: 100vh;
  border-left: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  z-index: 100;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}

.panel-header h3 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
}

.setting-section {
  margin-bottom: var(--spacing-xl);
}

.setting-section h4 {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.theme-colors {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.theme-color-btn {
  aspect-ratio: 1;
  border: 3px solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-color-btn:hover {
  transform: scale(1.05);
}

.theme-color-btn.active {
  border-color: var(--color-text-primary);
  box-shadow: 0 0 0 2px var(--color-background);
}

.custom-color {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.custom-color label {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.color-picker {
  width: 100%;
  height: 48px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.density-option {
  display: flex;
  flex-direction: column;
}

.density-option span {
  font-weight: 500;
}

.density-option small {
  color: var(--color-text-secondary);
  font-size: 0.75rem;
}

.pomodoro-fab {
  position: fixed;
  bottom: var(--spacing-xl);
  right: var(--spacing-xl);
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: var(--color-primary, #007aff);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-xl);
  transition: all var(--animation-duration, 300ms) ease;
  z-index: 50;
}

.pomodoro-fab:hover {
  transform: scale(1.1);
  box-shadow: 0 20px 40px -10px rgba(0, 122, 255, 0.5);
}

.suggestions-card {
  position: fixed;
  bottom: calc(var(--spacing-xl) + 80px);
  right: var(--spacing-xl);
  width: 320px;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  z-index: 50;
}

.suggestions-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
  font-weight: 600;
  color: var(--color-primary, #007aff);
}

.suggestions-card p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
  line-height: 1.5;
}

/* Transitions */
.expand-enter-active,
.expand-leave-active {
  transition: all var(--animation-duration, 300ms) ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 1000px;
  opacity: 1;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform var(--animation-duration, 300ms) ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--animation-duration, 300ms) ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
