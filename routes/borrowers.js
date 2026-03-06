import express from "express";
import pool from "../db/db.js";
import borrowerValidation from "../utils/borrowerValidation.js";
import { ValidationError, NotFoundError } from "../utils/errors.js";

const router = express.Router();

//Get a borrower's profile
router.get("/:id", async (req, res, next) => {
    try {
        const id = borrowerValidation.isValidBorrowerId(req.params.id);
        const result = await pool.query(
            `SELECT bw.id, bw.name, 
                COALESCE (
                    json_agg(
                        json_build_object(
                            'title', b.title,
                            'borrowed_at', l.borrowed_at,
                            'returned_at', l.returned_at
                        ) ORDER BY l.borrowed_at ASC
                    ) FILTER (WHERE b.title IS NOT NULL),
                    '[]'::json
                ) as loans 
            FROM borrowers bw 
            LEFT JOIN loans l ON l.borrower_id = bw.id 
            LEFT JOIN books b ON b.id = l.book_id 
            WHERE bw.id = $1 
            GROUP BY bw.id`,
            [id],
        );

        if (result.rows.length === 0) {
            throw new NotFoundError(`Borrower not found.`);
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

//Register a new borrower
router.post("/", async (req, res, next) => {
    try {
        const newBorrower = borrowerValidation.isValidBorrower(req.body);
        const emailResult = await pool.query(
            `SELECT EXISTS(SELECT 1 FROM borrowers WHERE email = $1)`,
            [newBorrower.email],
        );

        if (emailResult.rows[0].exists === true) {
            throw new ValidationError(`Email already exists.`);
        }

        const result = await pool.query(
            `INSERT INTO borrowers (name, email) VALUES ($1, $2) returning *`,
            [newBorrower.name, newBorrower.email],
        );

        res.status(201).json({
            message: "New borrower created.",
            borrower: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

export default router;
