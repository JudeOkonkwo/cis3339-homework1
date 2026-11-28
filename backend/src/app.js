const fs = require('fs');
const path = require('path');
const express = require('express');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const requireDatabase = require('./middleware/requireDatabase');
const errorHandler = require('./middleware/errorHandler');
const HttpError = require('./utils/HttpError');

// The production Vue build created by `npm run build`.
const CLIENT_DIR = path.join(__dirname, '..', '..', 'frontend', 'dist');

function createApiRouter() {
    const api = express.Router();

    api.use(express.json({ limit: '10kb' }));
    api.use(requireDatabase);
    api.use('/students', studentRoutes);
    api.use('/courses', courseRoutes);
    api.use('/enrollments', enrollmentRoutes);
    api.use(() => {
        throw new HttpError(404, 'API endpoint not found.');
    });

    return api;
}

function createApp() {
    const app = express();
    app.disable('x-powered-by');

    app.use('/api', createApiRouter());
    app.use(express.static(CLIENT_DIR));

    // Vue Router handles page URLs in the browser, so send index.html for them. This is what
    // lets someone refresh /courses without getting a 404. Missing files still return 404.
    app.get('/{*splat}', (req, res, next) => {
        if (path.extname(req.path) || !req.accepts('html')) {
            return next();
        }
        if (!fs.existsSync(path.join(CLIENT_DIR, 'index.html'))) {
            return res.status(503).type('text').send('The frontend has not been built yet. Run "npm run build", then reload.');
        }
        res.sendFile('index.html', { root: CLIENT_DIR });
    });

    app.use(errorHandler);

    return app;
}

module.exports = createApp;
