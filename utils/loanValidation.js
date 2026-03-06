import { ValidationError } from "./errors.js";

const isValidLoanId = (id) => {
    const num = Number(id);

    if (isNaN(num) || !Number.isInteger(num) || 0) {
        throw new ValidationError(`Invalid loan id.`);
    }

    return num;
};

export default { isValidLoanId };
