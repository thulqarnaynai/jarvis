/**
 * Notification Queue Module
 * Manages alerts and proactive notifications
 */

const notifications = [];

async function push(notification) {
  notifications.push({
    id: notifications.length,
    timestamp: new Date(),
    ...notification
  });
  
  console.log(`🔔 Notification queued: ${notification.message}`);
  
  return notifications[notifications.length - 1];
}

function getAll() {
  return notifications;
}

function getPending() {
  return notifications.filter(n => !n.acknowledged);
}

function acknowledge(id) {
  const notif = notifications.find(n => n.id === id);
  if (notif) {
    notif.acknowledged = true;
    console.log(`✓ Notification ${id} acknowledged`);
  }
  return notif;
}

function clear() {
  notifications.length = 0;
  console.log('✓ Notifications cleared');
}

module.exports = {
  push,
  getAll,
  getPending,
  acknowledge,
  clear
};
