const mongoose = require('mongoose');
const HttpError = require('../utils/HttpError');

const CONNECTED = 1;

// Answer right away with 503 if MongoDB is down, instead of leaving the request hanging.
function requireDatabase(req, res, next) {
    if (mongoose.connection.readyState !== CONNECTED) {
        throw new HttpError(503, 'The database is unavailable. Make sure MongoDB is running, then try again.');
    }
    next();
}

module.exports = requireDatabase;
