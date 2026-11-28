const path = require('path');

// Load the committed .env file from the project root, wherever the server is started from.
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const createApp = require('./src/app');
const { connectDatabase, disconnectDatabase } = require('./src/db');

async function start() {
    const { MONGODB_URI } = process.env;
    const port = Number(process.env.PORT) || 3000;

    if (!MONGODB_URI) {
        console.error('MONGODB_URI is not set. Check the .env file in the project root.');
        process.exit(1);
    }

    try {
        await connectDatabase(MONGODB_URI);
    } catch (error) {
        console.error(`Could not connect to MongoDB: ${error.message}`);
        console.error('Make sure MongoDB Community Edition is running locally and that MONGODB_URI in .env is correct.');
        process.exit(1);
    }

    // Express 5 passes startup problems (such as a busy port) to this callback.
    const server = createApp().listen(port, async (error) => {
        if (error) {
            const reason = error.code === 'EADDRINUSE'
                ? `Port ${port} is already in use. Stop the other program or change PORT in .env.`
                : error.message;
            console.error(`Could not start the server: ${reason}`);
            await disconnectDatabase();
            process.exit(1);
        }
        console.log(`Server is running on http://localhost:${port}`);
    });

    async function shutDown() {
        server.close();
        await disconnectDatabase();
        process.exit(0);
    }

    process.once('SIGINT', shutDown);
    process.once('SIGTERM', shutDown);
}

start();
