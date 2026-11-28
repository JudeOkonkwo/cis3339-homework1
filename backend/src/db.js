const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

let isShuttingDown = false;

mongoose.connection.on('disconnected', () => {
    if (!isShuttingDown) {
        console.warn('Lost the MongoDB connection. Waiting to reconnect...');
    }
});
mongoose.connection.on('reconnected', () => console.log('Reconnected to MongoDB.'));

async function connectDatabase(uri) {
    // Fail fast with a clear message instead of waiting the default 30 seconds.
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

    // MongoDB creates the database on first write. init() creates each collection and its
    // indexes now, so the unique rules are enforced from the very first request, even when
    // the database is empty or does not exist yet. No manual setup is ever needed.
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);

    console.log(`Connected to MongoDB database "${mongoose.connection.name}".`);
}

async function disconnectDatabase() {
    isShuttingDown = true;
    await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase };
