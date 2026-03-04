/**
 * Heartbeat Module
 * Proactive monitoring: email, calendar, mentions every 30 min
 */

const cron = require('node-cron');
const integrations = require('./integrations');
const llmHandler = require('./llm');
const notificationQueue = require('./notificationQueue');

let isRunning = false;

async function checkAll() {
  console.log('💓 Heartbeat: checking context...');
  
  try {
    const context = await integrations.getContext();
    
    // Check for urgent items
    const analysis = await llmHandler.analyze(context);
    
    if (analysis.alerts && analysis.alerts.length > 0) {
      console.log(`⚠️ Alerts found: ${analysis.alerts.length}`);
      
      // Queue notifications
      for (const alert of analysis.alerts) {
        await notificationQueue.push({
          type: 'alert',
          priority: alert.priority,
          message: alert.message,
          timestamp: new Date()
        });
      }
    }
    
    // Check for upcoming events
    if (analysis.upcomingEvents && analysis.upcomingEvents.length > 0) {
      console.log(`📅 Upcoming: ${analysis.upcomingEvents.length} events`);
    }
    
    console.log('✓ Heartbeat complete');
  } catch (error) {
    console.error('Heartbeat error:', error);
  }
}

function start() {
  if (isRunning) return;
  
  console.log('💓 Starting heartbeat...');
  
  // Run immediately
  checkAll();
  
  // Then every 30 minutes
  cron.schedule('*/30 * * * *', checkAll);
  
  isRunning = true;
  console.log('✓ Heartbeat scheduled (every 30 min)');
}

function stop() {
  isRunning = false;
  console.log('✗ Heartbeat stopped');
}

module.exports = { start, stop, checkAll };
