const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new Error(
      `Unable to reach the TaskFlow backend at ${API_BASE_URL}. (${err.message})`
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      (data && data.message) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function getTasks() {
  const data = await request('/api/tasks', { method: 'GET' });
  return Array.isArray(data?.tasks) ? data.tasks : [];
}

export async function createTask({ title, description, priority, status }) {
  const data = await request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({
      title,
      description,
      priority,
      status,
    }),
  });
  return data.task;
}

export async function updateTask(taskId, { title, description, priority, status }) {
  const data = await request(`/api/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify({
      title,
      description,
      priority,
      status,
    }),
  });
  return data.task;
}

export async function deleteTask(taskId) {
  return request(`/api/tasks/${taskId}`, {
    method: 'DELETE',
  });
}
