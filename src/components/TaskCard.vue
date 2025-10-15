<template>
  <div class="task-card glass" :class="`priority-${task.priority}`">
    <div class="priority-indicator" :style="{ background: priorityColor }" />
    
    <div class="task-header">
      <h4 class="task-title">{{ task.title }}</h4>
      <n-dropdown :options="menuOptions" @select="handleMenuSelect">
        <n-button text size="small">
          <MoreVertical :size="16" />
        </n-button>
      </n-dropdown>
    </div>

    <p v-if="task.description" class="task-description">
      {{ truncateText(task.description, 100) }}
    </p>

    <div v-if="task.tags.length > 0" class="task-tags">
      <n-tag
        v-for="tag in task.tags"
        :key="tag"
        size="small"
        :bordered="false"
      >
        {{ tag }}
      </n-tag>
    </div>

    <div v-if="task.checklist.length > 0" class="task-checklist">
      <CheckSquare :size="14" />
      <span>{{ completedChecklist }}/{{ task.checklist.length }}</span>
      <n-progress
        :percentage="checklistProgress"
        :show-indicator="false"
        :height="4"
        :border-radius="2"
        style="flex: 1"
      />
    </div>

    <div class="task-footer">
      <div class="task-assignees">
        <n-avatar-group :max="3" :size="24">
          <n-avatar
            v-for="assignee in task.assignees"
            :key="assignee"
            :size="24"
          >
            {{ getInitials(assignee) }}
          </n-avatar>
        </n-avatar-group>
      </div>

      <div class="task-meta">
        <div v-if="task.dueDate" class="due-date" :class="{ overdue: isOverdue }">
          <Calendar :size="14" />
          <span>{{ formatDate(task.dueDate) }}</span>
        </div>
        
        <button v-if="task.timeTracking.length > 0" class="time-track-btn">
          <Clock :size="14" />
          <span>{{ totalTime }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Calendar, Clock, CheckSquare, MoreVertical } from 'lucide-vue-next'
import type { Task } from '@/stores/tasks'

const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

const priorityColors = {
  low: '#8e8e93',
  medium: '#007aff',
  high: '#ff9500',
  urgent: '#ff3b30'
}

const priorityColor = computed(() => priorityColors[props.task.priority])

const completedChecklist = computed(() => {
  return props.task.checklist.filter(item => item.completed).length
})

const checklistProgress = computed(() => {
  if (props.task.checklist.length === 0) return 0
  return Math.round((completedChecklist.value / props.task.checklist.length) * 100)
})

const isOverdue = computed(() => {
  if (!props.task.dueDate) return false
  return new Date(props.task.dueDate) < new Date()
})

const totalTime = computed(() => {
  const total = props.task.timeTracking.reduce((sum, entry) => sum + entry.duration, 0)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
})

const menuOptions = [
  { label: 'Edit', key: 'edit' },
  { label: 'Duplicate', key: 'duplicate' },
  { label: 'Delete', key: 'delete' }
]

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

function formatDate(date: Date) {
  const d = new Date(date)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function handleMenuSelect(key: string) {
  console.log('Menu action:', key)
}
</script>

<style scoped>
.task-card {
  position: relative;
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
  overflow: hidden;
}

.task-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.priority-indicator {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
}

.task-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.task-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
  line-height: 1.4;
  flex: 1;
}

.task-description {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.task-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-md);
}

.task-checklist {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.task-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
}

.task-assignees {
  flex-shrink: 0;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
  justify-content: flex-end;
}

.due-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.due-date.overdue {
  color: var(--color-error);
  background: rgba(255, 59, 48, 0.1);
}

.time-track-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  border: none;
  cursor: pointer;
  transition: all var(--animation-duration, 300ms) ease;
}

.time-track-btn:hover {
  background: var(--color-surface-elevated);
}
</style>
