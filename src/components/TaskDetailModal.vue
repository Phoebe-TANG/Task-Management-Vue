<template>
  <n-modal
    v-model:show="isVisible"
    preset="card"
    :style="{ width: '800px', maxHeight: '90vh' }"
    :bordered="false"
    :segmented="{ content: true }"
    class="task-detail-modal"
  >
    <template #header>
      <div class="modal-header">
        <n-input
          v-model:value="localTask.title"
          placeholder="Task title"
          :bordered="false"
          size="large"
          class="title-input"
        />
        <div class="priority-badge" :style="{ background: priorityColor }">
          <AlertCircle :size="16" />
          <span>{{ localTask.priority }}</span>
        </div>
      </div>
    </template>

    <n-tabs type="line" animated>
      <n-tab-pane name="details" tab="Details">
        <div class="tab-content">
          <div class="form-section">
            <label>Description</label>
            <n-input
              v-model:value="localTask.description"
              type="textarea"
              placeholder="Add a description..."
              :autosize="{ minRows: 3, maxRows: 6 }"
            />
          </div>

          <div class="form-row">
            <div class="form-section">
              <label>Status</label>
              <n-select
                v-model:value="localTask.status"
                :options="statusOptions"
              />
            </div>

            <div class="form-section">
              <label>Priority</label>
              <n-select
                v-model:value="localTask.priority"
                :options="priorityOptions"
              />
            </div>
          </div>

          <div class="form-section">
            <label>Assignees</label>
            <n-select
              v-model:value="localTask.assignees"
              multiple
              :options="assigneeOptions"
              placeholder="Select assignees"
            />
          </div>

          <div class="form-section">
            <label>Due Date</label>
            <n-date-picker
              v-model:value="dueDateTime"
              type="datetime"
              clearable
              style="width: 100%"
            />
          </div>

          <div class="form-section">
            <label>Tags</label>
            <n-dynamic-tags v-model:value="localTask.tags" />
          </div>

          <div class="form-section">
            <label>Dependencies</label>
            <n-select
              multiple
              placeholder="Link dependent tasks"
              :options="[]"
            />
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="checklist" tab="Checklist">
        <div class="tab-content">
          <div class="checklist-header">
            <div class="progress-info">
              <n-progress
                type="circle"
                :percentage="checklistProgress"
                :stroke-width="12"
                style="width: 80px"
              >
                <!-- todooooooo -->
                <!-- <template #default="{ percentage }">
                  <span class="progress-label">{{ percentage }}%</span>
                </template> -->
              </n-progress>
              <div class="progress-text">
                <h4>
                  {{ completedItems }}/{{
                    localTask.checklist.length
                  }}
                  completed
                </h4>
                <p>Keep going! You're making great progress.</p>
              </div>
            </div>
          </div>

          <div class="checklist-items">
            <div
              v-for="(item, index) in localTask.checklist"
              :key="item.id"
              class="checklist-item"
            >
              <n-checkbox v-model:checked="item.completed" size="large" />
              <n-input
                v-model:value="item.title"
                placeholder="Checklist item"
                :class="{ completed: item.completed }"
              />
              <n-button text @click="removeChecklistItem(index)">
                <X :size="16" />
              </n-button>
            </div>
          </div>

          <n-button block dashed @click="addChecklistItem">
            <template #icon>
              <Plus :size="18" />
            </template>
            Add Item
          </n-button>
        </div>
      </n-tab-pane>

      <n-tab-pane name="time" tab="Time Tracking">
        <div class="tab-content">
          <div class="time-summary">
            <div class="time-stat">
              <Clock :size="24" />
              <div>
                <h4>{{ totalTimeTracked }}</h4>
                <p>Total Time</p>
              </div>
            </div>
            <div class="time-stat">
              <Timer :size="24" />
              <div>
                <h4>{{ pomodoroCount }}</h4>
                <p>Pomodoros</p>
              </div>
            </div>
            <div class="time-stat">
              <TrendingUp :size="24" />
              <div>
                <h4>{{ efficiency }}%</h4>
                <p>Efficiency</p>
              </div>
            </div>
          </div>

          <div class="time-actions">
            <n-button type="primary" size="large" @click="startPomodoro">
              <template #icon>
                <Play :size="18" />
              </template>
              Start Pomodoro
            </n-button>
            <n-button size="large" @click="showManualEntry = true">
              <template #icon>
                <Plus :size="18" />
              </template>
              Manual Entry
            </n-button>
          </div>

          <div class="time-history">
            <h4>History</h4>
            <div
              v-for="entry in localTask.timeTracking"
              :key="entry.id"
              class="time-entry"
            >
              <div class="entry-icon">
                <component
                  :is="entry.type === 'pomodoro' ? Timer : Clock"
                  :size="16"
                />
              </div>
              <div class="entry-info">
                <span class="entry-duration">{{
                  formatDuration(entry.duration)
                }}</span>
                <span class="entry-date">{{
                  formatDateTime(entry.startTime)
                }}</span>
              </div>
              <n-button text size="small">
                <Trash2 :size="14" />
              </n-button>
            </div>
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="attachments" tab="Attachments">
        <div class="tab-content">
          <n-upload multiple directory-dnd :max="5" @change="handleUpload">
            <n-upload-dragger>
              <div class="upload-area">
                <Paperclip :size="48" />
                <h4>Click or drag files to upload</h4>
                <p>Support for images, documents, and more</p>
              </div>
            </n-upload-dragger>
          </n-upload>

          <div v-if="localTask.attachments.length > 0" class="attachments-list">
            <div
              v-for="attachment in localTask.attachments"
              :key="attachment.id"
              class="attachment-item"
            >
              <div class="attachment-icon">
                <FileText :size="24" />
              </div>
              <div class="attachment-info">
                <span class="attachment-name">{{ attachment.name }}</span>
                <span class="attachment-size">{{
                  formatFileSize(attachment.size)
                }}</span>
              </div>
              <div class="attachment-actions">
                <n-button text size="small">
                  <Download :size="16" />
                </n-button>
                <n-button text size="small">
                  <Trash2 :size="16" />
                </n-button>
              </div>
            </div>
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="activity" tab="Activity">
        <div class="tab-content">
          <div class="activity-timeline">
            <div class="activity-item">
              <div class="activity-icon">
                <User :size="16" />
              </div>
              <div class="activity-content">
                <p><strong>John Doe</strong> created this task</p>
                <span class="activity-time">{{
                  formatDateTime(localTask.createdAt)
                }}</span>
              </div>
            </div>

            <div class="activity-item">
              <div class="activity-icon">
                <Edit :size="16" />
              </div>
              <div class="activity-content">
                <p><strong>Jane Smith</strong> updated the description</p>
                <span class="activity-time">2 hours ago</span>
              </div>
            </div>

            <div class="activity-item">
              <div class="activity-icon">
                <MessageSquare :size="16" />
              </div>
              <div class="activity-content">
                <p><strong>@Bob</strong> Great progress on this!</p>
                <span class="activity-time">1 day ago</span>
              </div>
            </div>
          </div>

          <div class="comment-input">
            <n-input
              placeholder="Add a comment... Use @ to mention"
              type="textarea"
              :autosize="{ minRows: 2 }"
            />
            <n-button type="primary">
              <template #icon>
                <Send :size="16" />
              </template>
              Comment
            </n-button>
          </div>
        </div>
      </n-tab-pane>
    </n-tabs>

    <template #footer>
      <div class="modal-footer">
        <div class="footer-left">
          <n-button @click="duplicateTask">
            <template #icon>
              <Copy :size="16" />
            </template>
            Duplicate
          </n-button>
          <n-button @click="createTemplate">
            <template #icon>
              <Save :size="16" />
            </template>
            Save as Template
          </n-button>
          <n-button @click="shareTask">
            <template #icon>
              <Share2 :size="16" />
            </template>
            Share
          </n-button>
        </div>
        <div class="footer-right">
          <n-button @click="closeModal">Cancel</n-button>
          <n-button type="primary" @click="saveTask">Save Changes</n-button>
        </div>
      </div>
    </template>
  </n-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useTaskStore, type Task } from '@/stores/tasks';
import {
  AlertCircle,
  Clock,
  Timer,
  TrendingUp,
  Play,
  Plus,
  X,
  Trash2,
  Paperclip,
  FileText,
  Download,
  User,
  Edit,
  MessageSquare,
  Send,
  Copy,
  Save,
  Share2,
} from 'lucide-vue-next';

const props = defineProps<{
  visible: boolean;
  taskId?: string;
}>();

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
}>();

const taskStore = useTaskStore();

const isVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

const localTask = ref<Task>({
  id: '',
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assignees: [],
  tags: [],
  checklist: [],
  timeTracking: [],
  attachments: [],
  createdAt: new Date(),
  updatedAt: new Date(),
});

const dueDateTime = ref<number | null>(null);
const showManualEntry = ref(false);

// Options
const statusOptions = [
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Review', value: 'review' },
  { label: 'Done', value: 'done' },
];

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const assigneeOptions = [
  { label: 'John Doe', value: 'John Doe' },
  { label: 'Jane Smith', value: 'Jane Smith' },
  { label: 'Bob Johnson', value: 'Bob Johnson' },
  { label: 'Alice Brown', value: 'Alice Brown' },
];

// Computed
const priorityColor = computed(() => {
  const colors = {
    low: '#8e8e93',
    medium: '#007aff',
    high: '#ff9500',
    urgent: '#ff3b30',
  };
  return colors[localTask.value.priority];
});

const checklistProgress = computed(() => {
  if (localTask.value.checklist.length === 0) return 0;
  const completed = localTask.value.checklist.filter(
    (item) => item.completed
  ).length;
  return Math.round((completed / localTask.value.checklist.length) * 100);
});

const completedItems = computed(() => {
  return localTask.value.checklist.filter((item) => item.completed).length;
});

const totalTimeTracked = computed(() => {
  const total = localTask.value.timeTracking.reduce(
    (sum, entry) => sum + entry.duration,
    0
  );
  return formatDuration(total);
});

const pomodoroCount = computed(() => {
  return localTask.value.timeTracking.filter(
    (entry) => entry.type === 'pomodoro'
  ).length;
});

const efficiency = computed(() => {
  return 85; // Placeholder
});

// Watch for task changes
watch(
  () => props.taskId,
  (newId) => {
    if (newId) {
      const task = taskStore.tasks.find((t) => t.id === newId);
      if (task) {
        localTask.value = { ...task };
        dueDateTime.value = task.dueDate
          ? new Date(task.dueDate).getTime()
          : null;
      }
    }
  },
  { immediate: true }
);

// Methods
function addChecklistItem() {
  localTask.value.checklist.push({
    id: `item-${Date.now()}`,
    title: '',
    completed: false,
  });
}

function removeChecklistItem(index: number) {
  localTask.value.checklist.splice(index, 1);
}

function startPomodoro() {
  console.log('Starting pomodoro...');
}

function handleUpload(options: any) {
  console.log('Upload:', options);
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDateTime(date: Date) {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function duplicateTask() {
  console.log('Duplicating task...');
}

function createTemplate() {
  console.log('Creating template...');
}

function shareTask() {
  console.log('Sharing task...');
}

function saveTask() {
  if (localTask.value.id) {
    taskStore.updateTask(localTask.value.id, {
      ...localTask.value,
      dueDate: dueDateTime.value ? new Date(dueDateTime.value) : undefined,
    });
  }
  closeModal();
}

function closeModal() {
  isVisible.value = false;
}
</script>

<style scoped>
.modal-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.title-input {
  flex: 1;
  font-size: 1.5rem;
  font-weight: 600;
}

.priority-badge {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs) var(--spacing-md);
  border-radius: var(--radius-md);
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.tab-content {
  padding: var(--spacing-lg) 0;
}

.form-section {
  margin-bottom: var(--spacing-lg);
}

.form-section label {
  display: block;
  margin-bottom: var(--spacing-sm);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-lg);
}

.checklist-header {
  margin-bottom: var(--spacing-xl);
}

.progress-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.progress-label {
  font-size: 1.25rem;
  font-weight: 600;
}

.progress-text h4 {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 1.125rem;
}

.progress-text p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.checklist-items {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.checklist-item .completed {
  text-decoration: line-through;
  opacity: 0.6;
}

.time-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

.time-stat {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.time-stat h4 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.time-stat p {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.time-actions {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
}

.time-history h4 {
  margin: 0 0 var(--spacing-md) 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
}

.time-entry {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  margin-bottom: var(--spacing-sm);
}

.entry-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-surface-elevated);
}

.entry-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.entry-duration {
  font-weight: 600;
  font-size: 0.9375rem;
}

.entry-date {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.upload-area {
  text-align: center;
  padding: var(--spacing-xl);
}

.upload-area h4 {
  margin: var(--spacing-md) 0 var(--spacing-xs) 0;
}

.upload-area p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.attachments-list {
  margin-top: var(--spacing-lg);
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  margin-bottom: var(--spacing-sm);
}

.attachment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-surface-elevated);
}

.attachment-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.attachment-name {
  font-weight: 500;
}

.attachment-size {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.attachment-actions {
  display: flex;
  gap: var(--spacing-xs);
}

.activity-timeline {
  margin-bottom: var(--spacing-xl);
}

.activity-item {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md) 0;
  border-left: 2px solid var(--color-border);
  padding-left: var(--spacing-lg);
  position: relative;
}

.activity-item::before {
  content: '';
  position: absolute;
  left: -5px;
  top: var(--spacing-md);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary, #007aff);
}

.activity-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-surface);
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-content p {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 0.9375rem;
}

.activity-time {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.comment-input {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
}

.footer-left,
.footer-right {
  display: flex;
  gap: var(--spacing-sm);
}
</style>
