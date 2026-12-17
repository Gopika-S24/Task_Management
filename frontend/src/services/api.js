const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new Error(
      `Network error: Unable to reach TaskFlow backend at ${API_BASE_URL}. (${err.message})`
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      (data && (data.message || data.error)) ||
      `HTTP error! Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function getTasks() {
  return request('/api/tasks', {
    method: 'GET',
  });
}

export async function addTask(task) {
  return request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      status: task.status,
    }),
  });
}

export async function updateTask(id, updatedTask) {
  return request(`/api/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: updatedTask.title,
      description: updatedTask.description ?? '',
      priority: updatedTask.priority,
      status: updatedTask.status,
    }),
  });
}

export async function deleteTask(id) {
  return request(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
}
