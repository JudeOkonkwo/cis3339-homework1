const HttpError = require('./HttpError');

// Returns the named values from a JSON request body. Only text and numbers are accepted,
// which stops objects such as {"$ne": null} from ever reaching a database query.
function readTextFields(body, names) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new HttpError(400, 'The request body must be a JSON object.');
    }

    const values = {};
    for (const name of names) {
        const value = body[name];
        if (value === undefined || value === null) {
            values[name] = '';
        } else if (typeof value === 'string' || Number.isFinite(value)) {
            values[name] = String(value).trim();
        } else {
            throw new HttpError(400, `The "${name}" field must be text.`, { [name]: 'This field must be text.' });
        }
    }
    return values;
}

// Makes user input safe to place inside a regular expression.
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Sorts IDs the way people expect (2 before 10).
const NUMERIC_ORDER = { locale: 'en', numericOrdering: true };

module.exports = { readTextFields, escapeRegex, NUMERIC_ORDER };
