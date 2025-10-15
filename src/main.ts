import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import './style.css';
import { create, NButton, NProgress } from 'naive-ui';

import { useTaskStore } from './stores/tasks';

const naive = create({
  components: [NButton, NProgress],
});
const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(naive);

const taskStore = useTaskStore();
taskStore.initializeSampleData();

app.mount('#app');
