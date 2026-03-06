import { ValidationError } from "./errors.js";

const isValidBorrowerId = (id) => {
    const num = Number(id);

    if (isNaN(num) || !Number.isInteger(num) || 0) {
        throw new ValidationError(`Invalid borrower id.`);
    }

    return num;
};

const isValidName = (name) => {
    if (!name) {
        throw new ValidationError(`Name is required.`);
    }

    if (typeof name !== "string") {
        throw new ValidationError(`Name must be a string.`);
    }

    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 100) {
        throw new ValidationError(`Name must 3-100 characters.`);
    }

    return trimmed;
};

const isValidEmail = (email) => {
    if (!email) {
        throw new ValidationError(`Email is required.`);
    }

    if (typeof email !== "string") {
        throw new ValidationError(`Email must be a string.`);
    }

    const trimmed = email.trim();
    if (trimmed.length < 3 || trimmed.length > 255) {
        throw new ValidationError(`Email must 3-255 characters.`);
    }

    const regExp = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!regExp.test(trimmed)) {
        throw new ValidationError(`Email is invalid.`);
    }

    return trimmed;
};

const isValidBorrower = (borrower) => {
    const name = isValidName(borrower.name);
    const email = isValidEmail(borrower.email);
    return {
        name,
        email,
    };
};

export default { isValidBorrower, isValidBorrowerId };
