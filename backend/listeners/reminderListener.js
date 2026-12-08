const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an async confirmation/reminder without blocking the HTTP response.
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(
      `[REMINDER] start ${new Date().toISOString()} | ${appointmentNo} | ${doctorName} | ${date} ${timeSlot}`
    );
    await delay(2000);
    console.log(
      `[REMINDER] done ${new Date().toISOString()} | ${appointmentNo}`
    );
  } catch (error) {
    // Catch errors locally so an async listener failure never crashes the server.
    console.error('[REMINDER] failed:', error.message);
  }
});
