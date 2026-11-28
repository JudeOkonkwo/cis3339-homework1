// An error that should be sent to the client with a specific HTTP status code.
class HttpError extends Error {
    constructor(status, message, fields) {
        super(message);
        this.status = status;
        this.fields = fields;
    }
}

module.exports = HttpError;
