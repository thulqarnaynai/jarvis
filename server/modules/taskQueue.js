/**
 * Task Queue Module
 * Manages background tasks: sending emails, scheduling, etc.
 */

const tasks = [];
let taskId = 1;

async function enqueue(task) {
  const id = taskId++;
  const taskObj = {
    id,
    type: task.type, // 'email', 'schedule', 'search', etc.
    data: task.data,
    status: 'pending',
    createdAt: new Date(),
    result: null
  };
  
  tasks.push(taskObj);
  console.log(`📋 Task queued: ${task.type} (ID: ${id})`);
  
  // Process task
  processTask(taskObj);
  
  return taskObj;
}

async function processTask(task) {
  try {
    task.status = 'processing';
    
    switch (task.type) {
      case 'email':
        task.result = await sendEmail(task.data);
        break;
      case 'schedule':
        task.result = await scheduleEvent(task.data);
        break;
      case 'search':
        task.result = await searchWeb(task.data);
        break;
      default:
        throw new Error(`Unknown task type: ${task.type}`);
    }
    
    task.status = 'completed';
    console.log(`✓ Task ${task.id} completed`);
  } catch (error) {
    task.status = 'failed';
    task.error = error.message;
    console.error(`✗ Task ${task.id} failed:`, error);
  }
}

async function sendEmail(data) {
  // Placeholder - integrate with Gmail API
  console.log(`📧 Would send email to ${data.to}: ${data.subject}`);
  return { sent: true, to: data.to };
}

async function scheduleEvent(data) {
  // Placeholder - integrate with Google Calendar API
  console.log(`📅 Would schedule: ${data.title}`);
  return { scheduled: true, title: data.title };
}

async function searchWeb(data) {
  // Placeholder - integrate with web search
  console.log(`🔍 Would search: ${data.query}`);
  return { results: [] };
}

function getTask(id) {
  return tasks.find(t => t.id === id);
}

function getAllTasks() {
  return tasks;
}

module.exports = {
  enqueue,
  getTask,
  getAllTasks,
  processTask
};
