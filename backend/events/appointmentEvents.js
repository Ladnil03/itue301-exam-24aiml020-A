const EventEmitter = require('events');

// Custom EventEmitter subclass for appointment lifecycle events.
class AppointmentEvents extends EventEmitter {}

// Export one shared instance so emitters and listeners stay decoupled across modules.
module.exports = new AppointmentEvents();
