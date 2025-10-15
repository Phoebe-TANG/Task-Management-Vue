<template>
  <div class="timeline-view">
    <!-- Header -->
    <div class="timeline-header glass">
      <div class="header-left">
        <h1>Timeline</h1>
        <n-button-group>
          <n-button
            v-for="view in timeViews"
            :key="view.value"
            :type="currentTimeView === view.value ? 'primary' : 'default'"
            @click="currentTimeView = view.value"
          >
            {{ view.label }}
          </n-button>
        </n-button-group>
      </div>

      <div class="header-center">
        <n-button text @click="previousPeriod">
          <ChevronLeft :size="20" />
        </n-button>
        <span class="current-period">{{ currentPeriodLabel }}</span>
        <n-button text @click="nextPeriod">
          <ChevronRight :size="20" />
        </n-button>
        <n-button @click="goToToday"> Today </n-button>
      </div>

      <div class="header-right">
        <n-button @click="showFocusMode = !showFocusMode">
          <template #icon>
            <component :is="showFocusMode ? EyeOff : Eye" :size="18" />
          </template>
          Focus Mode
        </n-button>
      </div>
    </div>

    <!-- Main Timeline Content -->
    <div class="timeline-content">
      <!-- Time Grid -->
      <div class="timeline-grid">
        <!-- Time Axis -->
        <div class="time-axis">
          <div class="time-header">Time</div>
          <div class="time-labels">
            <div
              v-for="hour in hours"
              :key="hour"
              class="time-label"
              :class="{ 'work-hours': isWorkHour(hour) }"
            >
              {{ formatHour(hour) }}
            </div>
          </div>
        </div>

        <!-- Timeline Canvas -->
        <div class="timeline-canvas" ref="canvasRef">
          <!-- Current Time Indicator -->
          <div
            class="current-time-line"
            :style="{ top: currentTimePosition + 'px' }"
          >
            <div class="time-marker"></div>
            <div class="time-line"></div>
          </div>

          <!-- Task Blocks -->
          <div
            v-for="task in scheduledTasks"
            :key="task.id"
            class="task-block"
            :class="[
              `priority-${task.priority}`,
              { dragging: draggingTask === task.id },
            ]"
            :style="getTaskStyle(task)"
            @mousedown="startDrag(task, $event)"
            @click="selectTask(task.id)"
          >
            <div class="task-block-header">
              <span class="task-block-title">{{ task.title }}</span>
              <span class="task-block-time">{{ getTaskDuration(task) }}</span>
            </div>
            <div v-if="task.checklist.length > 0" class="task-block-progress">
              <n-progress
                :percentage="getTaskProgress(task)"
                :show-indicator="false"
                :height="4"
              />
            </div>
            <!-- Resize Handles -->
            <div
              class="resize-handle top"
              @mousedown.stop="startResize(task, 'top', $event)"
            ></div>
            <div
              class="resize-handle bottom"
              @mousedown.stop="startResize(task, 'bottom', $event)"
            ></div>
          </div>

          <!-- Conflict Indicators -->
          <div
            v-for="conflict in conflicts"
            :key="conflict.id"
            class="conflict-indicator"
            :style="{
              top: conflict.top + 'px',
              height: conflict.height + 'px',
            }"
          >
            <AlertCircle :size="16" />
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <transition name="slide">
        <div v-if="!showFocusMode" class="timeline-sidebar glass">
          <div class="sidebar-section">
            <h3>Today's Tasks</h3>
            <div class="task-list">
              <div
                v-for="task in todayTasks"
                :key="task.id"
                class="sidebar-task"
                :class="{ scheduled: isScheduled(task) }"
                draggable="true"
                @dragstart="handleDragStart(task, $event)"
              >
                <div
                  class="task-priority"
                  :style="{ background: getPriorityColor(task.priority) }"
                ></div>
                <div class="task-info">
                  <span class="task-name">{{ task.title }}</span>
                  <span class="task-status">{{ task.status }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="sidebar-section">
            <h3>Time Distribution</h3>
            <div class="time-chart">
              <n-progress
                type="circle"
                :percentage="timeUtilization"
                :stroke-width="12"
                style="width: 120px"
              >
                <!-- todooo -->
                <!-- <template #default="{ percentage }">
                  <div class="chart-center">
                    <span class="chart-value">{{ percentage }}%</span>
                    <span class="chart-label">Utilized</span>
                  </div>
                </template> -->
              </n-progress>
              <div class="time-stats">
                <div class="stat-item">
                  <Clock :size="16" />
                  <span>{{ scheduledHours }}h scheduled</span>
                </div>
                <div class="stat-item">
                  <Zap :size="16" />
                  <span>{{ availableHours }}h available</span>
                </div>
              </div>
            </div>
          </div>

          <div class="sidebar-section">
            <h3>Focus Mode</h3>
            <div class="focus-controls">
              <n-button
                type="primary"
                block
                size="large"
                @click="startFocusSession"
              >
                <template #icon>
                  <Play :size="18" />
                </template>
                Start Focus Session
              </n-button>
              <div class="focus-settings">
                <label>Session Duration</label>
                <n-slider
                  v-model:value="focusDuration"
                  :min="15"
                  :max="120"
                  :step="15"
                  :marks="{ 25: '25m', 50: '50m', 90: '90m' }"
                />
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Task Detail Modal -->
    <TaskDetailModal
      v-model:visible="showTaskDetail"
      :task-id="selectedTaskId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useTaskStore, type Task } from '@/stores/tasks';
import { useThemeStore } from '@/stores/theme';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Clock,
  Zap,
  Play,
  AlertCircle,
} from 'lucide-vue-next';
import TaskDetailModal from '@/components/TaskDetailModal.vue';

const taskStore = useTaskStore();
const themeStore = useThemeStore();

// State
const currentTimeView = ref('day');
const currentDate = ref(new Date());
const showFocusMode = ref(false);
const showTaskDetail = ref(false);
const selectedTaskId = ref<string | null>(null);
const draggingTask = ref<string | null>(null);
const focusDuration = ref(50);
const canvasRef = ref<HTMLElement | null>(null);

// Time configuration
const hours = Array.from({ length: 24 }, (_, i) => i);
const workHoursStart = 9;
const workHoursEnd = 18;
const hourHeight = 60; // pixels per hour

// Options
const timeViews = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
];

// Computed
const currentPeriodLabel = computed(() => {
  const date = currentDate.value;
  if (currentTimeView.value === 'day') {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  }
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
});

const currentTimePosition = computed(() => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  return (hours + minutes / 60) * hourHeight;
});

const scheduledTasks = computed(() => {
  // Filter tasks that have time slots assigned
  return taskStore.tasks
    .filter((task) => task.dueDate)
    .map((task) => ({
      ...task,
      startTime: task.dueDate ? new Date(task.dueDate) : new Date(),
      duration: 60, // Default 1 hour, should be calculated from task data
    }));
});

const todayTasks = computed(() => {
  return taskStore.tasks.filter((task) => task.status !== 'done');
});

const timeUtilization = computed(() => {
  const totalMinutes = scheduledTasks.value.reduce(
    (sum, task) => sum + (task.duration || 60),
    0
  );
  const workMinutes = (workHoursEnd - workHoursStart) * 60;
  return Math.min(Math.round((totalMinutes / workMinutes) * 100), 100);
});

const scheduledHours = computed(() => {
  const totalMinutes = scheduledTasks.value.reduce(
    (sum, task) => sum + (task.duration || 60),
    0
  );
  return (totalMinutes / 60).toFixed(1);
});

const availableHours = computed(() => {
  return (
    workHoursEnd -
    workHoursStart -
    parseFloat(scheduledHours.value)
  ).toFixed(1);
});

const conflicts = computed(() => {
  // Detect overlapping tasks
  const overlaps: Array<{ id: string; top: number; height: number }> = [];
  const sorted = [...scheduledTasks.value].sort(
    (a, b) => a.startTime.getTime() - b.startTime.getTime()
  );

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    const currentEnd = new Date(
      current.startTime.getTime() + (current.duration || 60) * 60000
    );

    if (currentEnd > next.startTime) {
      const top =
        (current.startTime.getHours() + current.startTime.getMinutes() / 60) *
        hourHeight;
      const height =
        ((currentEnd.getTime() - current.startTime.getTime()) / 3600000) *
        hourHeight;
      overlaps.push({ id: `conflict-${i}`, top, height });
    }
  }

  return overlaps;
});

// Methods
function isWorkHour(hour: number) {
  return hour >= workHoursStart && hour < workHoursEnd;
}

function formatHour(hour: number) {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  if (hour < 12) return `${hour} AM`;
  return `${hour - 12} PM`;
}

function getTaskStyle(task: any) {
  const startHour = task.startTime.getHours();
  const startMinute = task.startTime.getMinutes();
  const top = (startHour + startMinute / 60) * hourHeight;
  const height = ((task.duration || 60) / 60) * hourHeight;

  const priorityColors = {
    low: '#8e8e93',
    medium: '#007aff',
    high: '#ff9500',
    urgent: '#ff3b30',
  };

  return {
    top: `${top}px`,
    height: `${height}px`,
    background: `linear-gradient(135deg, ${
      priorityColors[task.priority as keyof typeof priorityColors]
    }dd, ${priorityColors[task.priority as keyof typeof priorityColors]}99)`,
  };
}

function getTaskDuration(task: any) {
  const duration = task.duration || 60;
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

function getTaskProgress(task: Task) {
  if (task.checklist.length === 0) return 0;
  const completed = task.checklist.filter((item) => item.completed).length;
  return Math.round((completed / task.checklist.length) * 100);
}

function getPriorityColor(priority: string) {
  const colors = {
    low: '#8e8e93',
    medium: '#007aff',
    high: '#ff9500',
    urgent: '#ff3b30',
  };
  return colors[priority as keyof typeof colors];
}

function isScheduled(task: Task) {
  return scheduledTasks.value.some((t) => t.id === task.id);
}

function previousPeriod() {
  const date = new Date(currentDate.value);
  if (currentTimeView.value === 'day') {
    date.setDate(date.getDate() - 1);
  } else if (currentTimeView.value === 'week') {
    date.setDate(date.getDate() - 7);
  } else {
    date.setMonth(date.getMonth() - 1);
  }
  currentDate.value = date;
}

function nextPeriod() {
  const date = new Date(currentDate.value);
  if (currentTimeView.value === 'day') {
    date.setDate(date.getDate() + 1);
  } else if (currentTimeView.value === 'week') {
    date.setDate(date.getDate() + 7);
  } else {
    date.setMonth(date.getMonth() + 1);
  }
  currentDate.value = date;
}

function goToToday() {
  currentDate.value = new Date();
}

function selectTask(id: string) {
  selectedTaskId.value = id;
  taskStore.selectTask(id);
  showTaskDetail.value = true;
}

function startDrag(task: any, event: MouseEvent) {
  draggingTask.value = task.id;
  // Implement drag logic
}

function startResize(task: any, handle: 'top' | 'bottom', event: MouseEvent) {
  // Implement resize logic
  event.stopPropagation();
}

function handleDragStart(task: Task, event: DragEvent) {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('taskId', task.id);
  }
}

function startFocusSession() {
  showFocusMode.value = true;
  console.log(`Starting ${focusDuration.value} minute focus session`);
}

// Update current time line every minute
let timeInterval: number | null = null;

onMounted(() => {
  timeInterval = window.setInterval(() => {
    // Force reactivity update
    currentDate.value = new Date(currentDate.value);
  }, 60000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>

<style scoped>
.timeline-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-background);
}

.timeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
  gap: var(--spacing-lg);
}

.header-left,
.header-center,
.header-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.header-left h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.current-period {
  min-width: 200px;
  text-align: center;
  font-weight: 600;
  font-size: 1rem;
}

.timeline-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.timeline-grid {
  flex: 1;
  display: flex;
  overflow-y: auto;
  overflow-x: hidden;
}

.time-axis {
  width: 80px;
  flex-shrink: 0;
  border-right: 1px solid var(--color-border);
  background: var(--color-surface);
}

.time-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  background: var(--color-surface);
  z-index: 10;
}

.time-labels {
  position: relative;
}

.time-label {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  border-bottom: 1px solid var(--color-border);
  transition: all var(--animation-duration, 300ms) ease;
}

.time-label.work-hours {
  background: rgba(0, 122, 255, 0.03);
  font-weight: 500;
}

.timeline-canvas {
  flex: 1;
  position: relative;
  min-height: calc(24 * 60px);
}

.current-time-line {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 20;
  pointer-events: none;
}

.time-marker {
  position: absolute;
  left: -6px;
  top: -6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-error);
  box-shadow: 0 0 0 4px rgba(255, 59, 48, 0.2);
}

.time-line {
  height: 2px;
  background: var(--color-error);
  box-shadow: 0 0 8px rgba(255, 59, 48, 0.5);
}

.task-block {
  position: absolute;
  left: var(--spacing-md);
  right: var(--spacing-md);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  color: white;
  cursor: move;
  transition: all var(--animation-duration, 300ms) ease;
  border: 2px solid transparent;
  backdrop-filter: blur(10px);
}

.task-block:hover {
  transform: translateX(4px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(255, 255, 255, 0.3);
}

.task-block.dragging {
  opacity: 0.7;
  cursor: grabbing;
}

.task-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-xs);
}

.task-block-title {
  font-weight: 600;
  font-size: 0.9375rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-block-time {
  font-size: 0.75rem;
  opacity: 0.9;
}

.task-block-progress {
  margin-top: var(--spacing-sm);
}

.resize-handle {
  position: absolute;
  left: 0;
  right: 0;
  height: 8px;
  cursor: ns-resize;
  z-index: 10;
}

.resize-handle.top {
  top: 0;
}

.resize-handle.bottom {
  bottom: 0;
}

.resize-handle:hover {
  background: rgba(255, 255, 255, 0.2);
}

.conflict-indicator {
  position: absolute;
  right: var(--spacing-sm);
  width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 59, 48, 0.1);
  border: 2px solid var(--color-error);
  border-radius: var(--radius-md);
  color: var(--color-error);
  z-index: 15;
}

.timeline-sidebar {
  width: 320px;
  border-left: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-section {
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);
}

.sidebar-section h3 {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.sidebar-task {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: grab;
  transition: all var(--animation-duration, 300ms) ease;
}

.sidebar-task:hover {
  transform: translateX(4px);
  box-shadow: var(--shadow-md);
}

.sidebar-task.scheduled {
  opacity: 0.5;
}

.task-priority {
  width: 4px;
  height: 32px;
  border-radius: 2px;
}

.task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-name {
  font-weight: 500;
  font-size: 0.9375rem;
}

.task-status {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  text-transform: capitalize;
}

.time-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-lg);
}

.chart-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chart-value {
  font-size: 1.5rem;
  font-weight: 600;
}

.chart-label {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.time-stats {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-surface-elevated);
  font-size: 0.875rem;
}

.focus-controls {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.focus-settings {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.focus-settings label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.slide-enter-active,
.slide-leave-active {
  transition: transform var(--animation-duration, 300ms) ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
</style>
