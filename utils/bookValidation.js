import { ValidationError } from "./errors.js";

const isValidBookId = (id) => {
    const num = Number(id);

    if (isNaN(num) || !Number.isInteger(num) || num <= 0) {
        throw new ValidationError(`Invalid book id.`);
    }

    return num;
};

const isValidTitle = (title) => {
    if (!title) {
        throw new ValidationError(`Title is required.`);
    }

    if (typeof title !== "string") {
        throw new ValidationError(`Title must be a string.`);
    }

    const trimmed = title.trim();
    if (trimmed.length < 3 || trimmed.length > 255) {
        throw new ValidationError(`Title must 3-255 characters.`);
    }

    return trimmed;
};

const isValidAuthor = (author) => {
    if (!author) {
        throw new ValidationError(`Author is required.`);
    }

    if (typeof author !== "string") {
        throw new ValidationError(`Author must be a string.`);
    }

    const trimmed = author.trim();
    if (trimmed.length < 3 || trimmed.length > 100) {
        throw new ValidationError(`Author must 3-100 characters.`);
    }

    return trimmed;
};

const isValidGenre = (genre) => {
    if (!genre) {
        throw new ValidationError(`Genre is required.`);
    }

    if (typeof genre !== "string") {
        throw new ValidationError(`Genre must be a string`);
    }

    const trimmed = genre.trim();
    if (trimmed.length < 3 || trimmed.length > 30) {
        throw new ValidationError(`Genre must 3-30 characters.`);
    }

    return trimmed;
};

const isValidAvailable = (available) => {
    if (available !== undefined) {
        if (available !== "true" && available !== "false") {
            throw new ValidationError(`Invalid value for available.`);
        }
    }

    return available === "true";
};

const isValidBook = (book) => {
    const title = isValidTitle(book.title);
    const author = isValidAuthor(book.author);
    const genre = isValidGenre(book.genre);
    const available = isValidAvailable(book.available);

    return {
        title,
        author,
        genre,
        available,
    };
};

export default { isValidBook, isValidBookId, isValidAvailable };
