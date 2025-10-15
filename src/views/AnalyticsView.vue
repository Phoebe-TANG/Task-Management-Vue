<template>
  <div class="analytics-view">
    <!-- Header -->
    <div class="analytics-header">
      <div>
        <h1>Analytics & Insights</h1>
        <p>Track your productivity and discover patterns</p>
      </div>
      <n-select
        v-model:value="timeRange"
        :options="timeRangeOptions"
        style="width: 200px"
      />
    </div>

    <!-- Overview Cards -->
    <div class="overview-grid">
      <div class="stat-card glass">
        <div
          class="stat-icon"
          style="background: linear-gradient(135deg, #007aff, #5ac8fa)"
        >
          <CheckCircle2 :size="24" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Completion Rate</span>
          <span class="stat-value">{{ completionRate }}%</span>
          <span class="stat-change positive">
            <TrendingUp :size="14" />
            +12% from last week
          </span>
        </div>
      </div>

      <div class="stat-card glass">
        <div
          class="stat-icon"
          style="background: linear-gradient(135deg, #34c759, #63e6a0)"
        >
          <Clock :size="24" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Avg. Focus Time</span>
          <span class="stat-value">{{ avgFocusTime }}h</span>
          <span class="stat-change positive">
            <TrendingUp :size="14" />
            +0.5h from last week
          </span>
        </div>
      </div>

      <div class="stat-card glass">
        <div
          class="stat-icon"
          style="background: linear-gradient(135deg, #af52de, #bf5af2)"
        >
          <Target :size="24" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Goals Progress</span>
          <span class="stat-value">{{ goalsProgress }}%</span>
          <span class="stat-change neutral">
            <Minus :size="14" />
            No change
          </span>
        </div>
      </div>

      <div class="stat-card glass">
        <div
          class="stat-icon"
          style="background: linear-gradient(135deg, #ff9500, #ffcc00)"
        >
          <Zap :size="24" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Productivity Score</span>
          <span class="stat-value">{{ productivityScore }}</span>
          <span class="stat-change positive">
            <TrendingUp :size="14" />
            +8 points
          </span>
        </div>
      </div>
    </div>

    <!-- Personalized Insights -->
    <div class="insights-section glass">
      <div class="section-header">
        <Lightbulb :size="24" />
        <h2>Personalized Insights</h2>
      </div>
      <div class="insights-grid">
        <div class="insight-card">
          <div class="insight-icon">
            <Calendar :size="20" />
          </div>
          <div class="insight-content">
            <h4>Peak Productivity Day</h4>
            <p>You're most productive on <strong>Wednesdays</strong></p>
            <span class="insight-tip"
              >Schedule important tasks for mid-week</span
            >
          </div>
        </div>

        <div class="insight-card">
          <div class="insight-icon">
            <Clock :size="20" />
          </div>
          <div class="insight-content">
            <h4>Best Focus Hours</h4>
            <p>Your deep work window is <strong>2:00 PM - 4:00 PM</strong></p>
            <span class="insight-tip">Block this time for complex tasks</span>
          </div>
        </div>

        <div class="insight-card">
          <div class="insight-icon">
            <Repeat :size="20" />
          </div>
          <div class="insight-content">
            <h4>Automation Opportunity</h4>
            <p>
              You have <strong>5 recurring tasks</strong> that could be
              automated
            </p>
            <span class="insight-tip">Create templates to save time</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="charts-grid">
      <!-- Completion Trend -->
      <div class="chart-card glass">
        <div class="chart-header">
          <h3>Completion Trend</h3>
          <n-button-group size="small">
            <n-button
              v-for="period in ['Week', 'Month', 'Year']"
              :key="period"
              :type="chartPeriod === period ? 'primary' : 'default'"
              @click="chartPeriod = period"
            >
              {{ period }}
            </n-button>
          </n-button-group>
        </div>
        <div class="chart-content">
          <div class="line-chart">
            <svg viewBox="0 0 400 200" class="chart-svg">
              <!-- Grid lines -->
              <line
                v-for="i in 5"
                :key="`grid-${i}`"
                :x1="0"
                :y1="i * 40"
                :x2="400"
                :y2="i * 40"
                stroke="var(--color-border)"
                stroke-width="1"
                opacity="0.3"
              />

              <!-- Data line -->
              <polyline
                :points="completionTrendPoints"
                fill="none"
                stroke="url(#gradient1)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />

              <!-- Area fill -->
              <polygon
                :points="completionTrendArea"
                fill="url(#gradient1)"
                opacity="0.2"
              />

              <!-- Data points -->
              <circle
                v-for="(point, i) in completionTrendData"
                :key="`point-${i}`"
                :cx="(i / (completionTrendData.length - 1)) * 400"
                :cy="200 - (point / 100) * 200"
                r="4"
                fill="var(--color-primary, #007aff)"
              />

              <defs>
                <linearGradient
                  id="gradient1"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stop-color="var(--color-primary, #007aff)"
                  />
                  <stop
                    offset="100%"
                    stop-color="var(--color-primary-blue-light, #5ac8fa)"
                  />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div class="chart-legend">
            <span
              v-for="(label, i) in chartLabels"
              :key="i"
              class="legend-item"
            >
              {{ label }}
            </span>
          </div>
        </div>
      </div>

      <!-- Time Distribution -->
      <div class="chart-card glass">
        <div class="chart-header">
          <h3>Time Distribution</h3>
        </div>
        <div class="chart-content">
          <div class="donut-chart">
            <svg viewBox="0 0 200 200" class="chart-svg">
              <circle
                v-for="(segment, i) in timeDistribution"
                :key="`segment-${i}`"
                cx="100"
                cy="100"
                r="70"
                fill="none"
                :stroke="segment.color"
                stroke-width="30"
                :stroke-dasharray="`${segment.percentage * 4.4} 440`"
                :stroke-dashoffset="-segment.offset * 4.4"
                stroke-linecap="round"
              />
              <text x="100" y="95" text-anchor="middle" class="donut-value">
                {{ totalHours }}h
              </text>
              <text x="100" y="115" text-anchor="middle" class="donut-label">
                Total Time
              </text>
            </svg>
          </div>
          <div class="distribution-legend">
            <div
              v-for="item in timeDistribution"
              :key="item.label"
              class="legend-row"
            >
              <div
                class="legend-color"
                :style="{ background: item.color }"
              ></div>
              <span class="legend-label">{{ item.label }}</span>
              <span class="legend-value">{{ item.hours }}h</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Task Types -->
      <div class="chart-card glass">
        <div class="chart-header">
          <h3>Task Types</h3>
        </div>
        <div class="chart-content">
          <div class="bar-chart">
            <div v-for="item in taskTypes" :key="item.type" class="bar-item">
              <div class="bar-label">{{ item.type }}</div>
              <div class="bar-container">
                <div
                  class="bar-fill"
                  :style="{
                    width: `${item.percentage}%`,
                    background: item.color,
                  }"
                >
                  <span class="bar-value">{{ item.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Efficiency Score -->
      <div class="chart-card glass">
        <div class="chart-header">
          <h3>Efficiency Score</h3>
        </div>
        <div class="chart-content">
          <div class="efficiency-gauge">
            <n-progress
              type="dashboard"
              :percentage="efficiencyScore"
              :stroke-width="12"
              gap-position="bottom"
              style="width: 200px"
            >
              <!-- todoooo <template #default="{ percentage }">
                <div class="gauge-center">
                  <span class="gauge-value">{{ percentage }}</span>
                  <span class="gauge-label">Score</span>
                </div>
              </template> -->
            </n-progress>
            <div class="efficiency-breakdown">
              <div class="breakdown-item">
                <span class="breakdown-label">Task Completion</span>
                <n-progress :percentage="85" :show-indicator="false" />
              </div>
              <div class="breakdown-item">
                <span class="breakdown-label">Time Management</span>
                <n-progress :percentage="92" :show-indicator="false" />
              </div>
              <div class="breakdown-item">
                <span class="breakdown-label">Focus Quality</span>
                <n-progress :percentage="78" :show-indicator="false" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Goals Section -->
    <div class="goals-section glass">
      <div class="section-header">
        <Target :size="24" />
        <h2>Goals & Targets</h2>
        <n-button type="primary">
          <template #icon>
            <Plus :size="16" />
          </template>
          New Goal
        </n-button>
      </div>
      <div class="goals-list">
        <div v-for="goal in goals" :key="goal.id" class="goal-item">
          <div class="goal-info">
            <h4>{{ goal.title }}</h4>
            <p>{{ goal.description }}</p>
          </div>
          <div class="goal-progress">
            <n-progress
              type="circle"
              :percentage="goal.progress"
              :stroke-width="8"
              style="width: 80px"
            >
              <!-- todoooooo
                <template #default="{ percentage }">
                <span class="goal-percentage">{{ percentage }}%</span>
              </template> -->
            </n-progress>
            <div class="goal-stats">
              <span>{{ goal.completed }}/{{ goal.total }} tasks</span>
              <span class="goal-deadline">Due {{ goal.deadline }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Export Section -->
    <div class="export-section glass">
      <div class="export-content">
        <FileText :size="32" />
        <div>
          <h3>Export Analytics Report</h3>
          <p>Download a comprehensive report of your productivity data</p>
        </div>
      </div>
      <n-space>
        <n-button>
          <template #icon>
            <Download :size="16" />
          </template>
          Export PDF
        </n-button>
        <n-button>
          <template #icon>
            <Download :size="16" />
          </template>
          Export CSV
        </n-button>
      </n-space>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useTaskStore } from '@/stores/tasks';
import { useThemeStore } from '@/stores/theme';
import {
  CheckCircle2,
  Clock,
  Target,
  Zap,
  TrendingUp,
  Minus,
  Lightbulb,
  Calendar,
  Repeat,
  Plus,
  FileText,
  Download,
} from 'lucide-vue-next';

const taskStore = useTaskStore();
const themeStore = useThemeStore();

// State
const timeRange = ref('week');
const chartPeriod = ref('Week');

// Options
const timeRangeOptions = [
  { label: 'Last 7 Days', value: 'week' },
  { label: 'Last 30 Days', value: 'month' },
  { label: 'Last 90 Days', value: 'quarter' },
  { label: 'Last Year', value: 'year' },
];

// Mock Data
const completionRate = ref(87);
const avgFocusTime = ref(4.2);
const goalsProgress = ref(65);
const productivityScore = ref(92);
const totalHours = ref(32);
const efficiencyScore = ref(85);

const completionTrendData = [65, 72, 68, 78, 85, 82, 87];
const chartLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const completionTrendPoints = computed(() => {
  return completionTrendData
    .map((value, i) => {
      const x = (i / (completionTrendData.length - 1)) * 400;
      const y = 200 - (value / 100) * 200;
      return `${x},${y}`;
    })
    .join(' ');
});

const completionTrendArea = computed(() => {
  const points = completionTrendData
    .map((value, i) => {
      const x = (i / (completionTrendData.length - 1)) * 400;
      const y = 200 - (value / 100) * 200;
      return `${x},${y}`;
    })
    .join(' ');
  return `${points} 400,200 0,200`;
});

const timeDistribution = [
  {
    label: 'Development',
    hours: 12,
    percentage: 37.5,
    color: '#007aff',
    offset: 0,
  },
  { label: 'Design', hours: 8, percentage: 25, color: '#34c759', offset: 37.5 },
  {
    label: 'Meetings',
    hours: 6,
    percentage: 18.75,
    color: '#ff9500',
    offset: 62.5,
  },
  {
    label: 'Planning',
    hours: 6,
    percentage: 18.75,
    color: '#af52de',
    offset: 81.25,
  },
];

const taskTypes = [
  { type: 'Feature', count: 24, percentage: 60, color: '#007aff' },
  { type: 'Bug Fix', count: 12, percentage: 30, color: '#ff3b30' },
  { type: 'Documentation', count: 8, percentage: 20, color: '#34c759' },
  { type: 'Research', count: 6, percentage: 15, color: '#af52de' },
];

const goals = [
  {
    id: '1',
    title: 'Complete Q4 Features',
    description: 'Finish all planned features for Q4 release',
    progress: 75,
    completed: 15,
    total: 20,
    deadline: 'Dec 31',
  },
  {
    id: '2',
    title: 'Improve Code Quality',
    description: 'Reduce technical debt and improve test coverage',
    progress: 60,
    completed: 12,
    total: 20,
    deadline: 'Jan 15',
  },
  {
    id: '3',
    title: 'Learn New Framework',
    description: 'Complete advanced Vue 3 course',
    progress: 45,
    completed: 9,
    total: 20,
    deadline: 'Feb 1',
  },
];
</script>

<style scoped>
.analytics-view {
  min-height: 100vh;
  background: var(--color-background);
  padding: var(--spacing-2xl);
}

.analytics-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-2xl);
}

.analytics-header h1 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(
    135deg,
    var(--color-primary, #007aff),
    var(--color-primary-blue-light, #5ac8fa)
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.analytics-header p {
  margin: 0;
  font-size: 1.125rem;
  color: var(--color-text-secondary);
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-2xl);
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8125rem;
  font-weight: 500;
}

.stat-change.positive {
  color: var(--color-success);
}

.stat-change.neutral {
  color: var(--color-text-secondary);
}

.insights-section {
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  margin-bottom: var(--spacing-2xl);
}

.section-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
}

.section-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  flex: 1;
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--spacing-lg);
}

.insight-card {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.insight-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-primary, #007aff);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.insight-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.insight-content h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.insight-content p {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
}

.insight-tip {
  font-size: 0.8125rem;
  color: var(--color-primary, #007aff);
  font-weight: 500;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-2xl);
}

.chart-card {
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-lg);
}

.chart-header h3 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.chart-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.line-chart,
.donut-chart {
  width: 100%;
}

.chart-svg {
  width: 100%;
  height: auto;
}

.chart-legend {
  display: flex;
  justify-content: space-between;
  padding: 0 var(--spacing-sm);
}

.legend-item {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

.donut-value {
  font-size: 2rem;
  font-weight: 700;
  fill: var(--color-text-primary);
}

.donut-label {
  font-size: 0.875rem;
  fill: var(--color-text-secondary);
}

.distribution-legend {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.legend-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-label {
  flex: 1;
  font-size: 0.875rem;
}

.legend-value {
  font-weight: 600;
  font-size: 0.875rem;
}

.bar-chart {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.bar-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.bar-label {
  width: 120px;
  font-size: 0.875rem;
  font-weight: 500;
}

.bar-container {
  flex: 1;
  height: 32px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 var(--spacing-sm);
  border-radius: var(--radius-md);
  transition: width var(--animation-duration, 300ms) ease;
}

.bar-value {
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
}

.efficiency-gauge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xl);
}

.gauge-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.gauge-value {
  font-size: 2.5rem;
  font-weight: 700;
}

.gauge-label {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.efficiency-breakdown {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.breakdown-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.breakdown-label {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

.goals-section {
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  margin-bottom: var(--spacing-2xl);
}

.goals-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.goal-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  gap: var(--spacing-xl);
}

.goal-info {
  flex: 1;
}

.goal-info h4 {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.goal-info p {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
}

.goal-progress {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.goal-percentage {
  font-size: 1.25rem;
  font-weight: 600;
}

.goal-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.875rem;
}

.goal-deadline {
  color: var(--color-text-secondary);
}

.export-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
}

.export-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.export-content h3 {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.export-content p {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
}
</style>
