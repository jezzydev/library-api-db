class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.status = 400;
        this.name = 'ValidationError';
        this.message = message;
    }
}

class NotFoundError extends Error {
    constructor(message) {
        super(message);
        this.status = 404;
        this.name = 'NotFoundError';
        this.message = message;
    }
}

export { ValidationError, NotFoundError };