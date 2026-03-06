import express from "express";
import pool from "../db/db.js";
import bookValidation from "../utils/bookValidation.js";
import borrowerValidation from "../utils/borrowerValidation.js";
import loanValidation from "../utils/loanValidation.js";
import { NotFoundError } from "../utils/errors.js";

const router = express.Router();

//Check out a book
router.post("/", async (req, res, next) => {
    try {
        const bookId = bookValidation.isValidBookId(req.body.book_id);
        const borrowerId = borrowerValidation.isValidBorrowerId(
            req.body.borrower_id,
        );

        //check if borrower exists
        const borrowerResult = await pool.query(
            `SELECT EXISTS(SELECT 1 FROM borrowers WHERE id = $1)`,
            [borrowerId],
        );

        if (borrowerResult.rows[0].exists === false) {
            throw new NotFoundError(`Borrower not found.`);
        }

        //check if book exists
        const bookResult = await pool.query(
            `SELECT * FROM books WHERE id = $1`,
            [bookId],
        );

        if (bookResult.rows.length === 0) {
            throw new NotFoundError(`Book not found`);
        }

        //check if book is available
        if (bookResult.rows[0].available === false) {
            return res.status(409).json({ message: "Book is not available." });
        }

        //checkout the book
        const checkoutResult = await checkoutBook(bookId, borrowerId);
        res.status(201).json({
            message: "Book checked out successfully.",
            loan: checkoutResult.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

async function checkoutBook(bookId, borrowerId) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const addLoanQuery = `INSERT INTO loans (book_id, borrower_id) VALUES ($1, $2) returning *`;
        const newLoan = await client.query(addLoanQuery, [bookId, borrowerId]);

        const updateBookQuery = `UPDATE books SET available = false WHERE id = $1`;
        await client.query(updateBookQuery, [bookId]);

        await client.query("COMMIT");
        return newLoan;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        await client.release();
    }
}

//Return a book
router.put("/:id/return", async (req, res, next) => {
    try {
        const loanId = loanValidation.isValidLoanId(req.params.id);
        const checkLoanResult = await pool.query(
            `SELECT * FROM loans WHERE id = $1 AND returned_at IS NULL`,
            [loanId],
        );

        if (checkLoanResult.rows.length === 0) {
            throw new NotFoundError(
                `Loan not found or book has already been returned.`,
            );
        }

        const loanResult = await returnBook(loanId);

        res.json({
            messeage: "Book returned successfully.",
            loan: loanResult.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

async function returnBook(loanId) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const updateLoansQuery = `UPDATE loans SET returned_at = $1 WHERE id = $2 returning *`;
        const loan = await client.query(updateLoansQuery, [new Date(), loanId]);

        const updateBookQuery = `UPDATE books b
            SET available = true 
            FROM loans l 
            WHERE l.id = $1
            AND l.book_id = b.id`;
        await client.query(updateBookQuery, [loanId]);

        await client.query("COMMIT");
        return loan;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        await client.release();
    }
}

export default router;
