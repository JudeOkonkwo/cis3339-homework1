const mongoose = require('mongoose');

const DATABASE_CONNECTION_ERRORS = new Set([
    'MongooseServerSelectionError',
    'MongoServerSelectionError',
    'MongoNetworkError',
    'MongoNetworkTimeoutError',
    'MongoNotConnectedError',
]);

// Turns any error into a JSON response with a matching HTTP status code.
function describeError(error) {
    if (error.type === 'entity.parse.failed') {
        return { status: 400, message: 'The request body is not valid JSON.' };
    }

    if (error instanceof mongoose.Error.ValidationError) {
        const fields = {};
        for (const [field, detail] of Object.entries(error.errors)) {
            fields[field] = detail.message;
        }
        return { status: 400, message: Object.values(fields).join(' '), fields };
    }

    if (error.code === 11000) {
        return { status: 409, message: 'That record already exists.' };
    }

    if (DATABASE_CONNECTION_ERRORS.has(error.name)) {
        return { status: 503, message: 'The database is unavailable. Make sure MongoDB is running, then try again.' };
    }

    // HttpError, plus client errors raised by Express itself (bad URL, body too large).
    if (error.status >= 400 && error.status < 600) {
        return { status: error.status, message: error.message, fields: error.fields };
    }

    return { status: 500, message: 'Something went wrong on the server.' };
}

// Express recognises an error handler by its four parameters.
function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    const { status, message, fields } = describeError(error);
    if (status === 500) {
        console.error(error);
    }
    res.status(status).json({ error: message, fields });
}

module.exports = errorHandler;
