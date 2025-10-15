import { defineStore } from "pinia"
import { ref, computed } from "vue"

export type TaskStatus = "todo" | "in-progress" | "review" | "done"
export type TaskPriority = "low" | "medium" | "high" | "urgent"

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignees: string[]
  dueDate?: Date
  tags: string[]
  checklist: ChecklistItem[]
  timeTracking: TimeEntry[]
  attachments: Attachment[]
  createdAt: Date
  updatedAt: Date
}

export interface ChecklistItem {
  id: string
  title: string
  completed: boolean
}

export interface TimeEntry {
  id: string
  startTime: Date
  endTime?: Date
  duration: number
  type: "pomodoro" | "manual"
}

export interface Attachment {
  id: string
  name: string
  url: string
  type: string
  size: number
}

export const useTaskStore = defineStore("tasks", () => {
  const tasks = ref<Task[]>([])
  const selectedTaskId = ref<string | null>(null)

  // Computed
  const selectedTask = computed(() => {
    return tasks.value.find((t) => t.id === selectedTaskId.value)
  })

  const tasksByStatus = computed(() => {
    return {
      todo: tasks.value.filter((t) => t.status === "todo"),
      "in-progress": tasks.value.filter((t) => t.status === "in-progress"),
      review: tasks.value.filter((t) => t.status === "review"),
      done: tasks.value.filter((t) => t.status === "done"),
    }
  })

  // Actions
  function addTask(task: Omit<Task, "id" | "createdAt" | "updatedAt">) {
    const newTask: Task = {
      ...task,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    tasks.value.push(newTask)
    return newTask
  }

  function updateTask(id: string, updates: Partial<Task>) {
    const index = tasks.value.findIndex((t) => t.id === id)
    if (index !== -1) {
      tasks.value[index] = {
        ...tasks.value[index],
        ...updates,
        updatedAt: new Date(),
      }
    }
  }

  function deleteTask(id: string) {
    const index = tasks.value.findIndex((t) => t.id === id)
    if (index !== -1) {
      tasks.value.splice(index, 1)
    }
  }

  function selectTask(id: string | null) {
    selectedTaskId.value = id
  }

  function generateId() {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Initialize with sample data
  function initializeSampleData() {
    const sampleTasks: Omit<Task, "id" | "createdAt" | "updatedAt">[] = [
      {
        title: "Design new landing page",
        description: "Create a modern, iOS-inspired landing page with glassmorphism effects",
        status: "in-progress",
        priority: "high",
        assignees: ["John Doe"],
        tags: ["design", "frontend"],
        checklist: [
          { id: "1", title: "Create wireframes", completed: true },
          { id: "2", title: "Design mockups", completed: true },
          { id: "3", title: "Implement components", completed: false },
        ],
        timeTracking: [],
        attachments: [],
      },
      {
        title: "Implement authentication",
        description: "Add user authentication with JWT tokens",
        status: "todo",
        priority: "urgent",
        assignees: ["Jane Smith"],
        tags: ["backend", "security"],
        checklist: [],
        timeTracking: [],
        attachments: [],
      },
      {
        title: "Write API documentation",
        description: "Document all API endpoints with examples",
        status: "review",
        priority: "medium",
        assignees: ["Bob Johnson"],
        tags: ["documentation"],
        checklist: [],
        timeTracking: [],
        attachments: [],
      },
      {
        title: "Setup CI/CD pipeline",
        description: "Configure automated testing and deployment",
        status: "done",
        priority: "high",
        assignees: ["Alice Brown"],
        tags: ["devops"],
        checklist: [],
        timeTracking: [],
        attachments: [],
      },
    ]

    sampleTasks.forEach((task) => addTask(task))
  }

  return {
    tasks,
    selectedTaskId,
    selectedTask,
    tasksByStatus,
    addTask,
    updateTask,
    deleteTask,
    selectTask,
    initializeSampleData,
  }
})
