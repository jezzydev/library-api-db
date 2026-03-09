import express from "express";
import pool from "../db/db.js";
import bookValidation from "../utils/bookValidation.js";
import { NotFoundError } from "../utils/errors.js";

const router = express.Router();

//Get all books
router.get("/", async (req, res, next) => {
    try {
        const values = [];
        const paramsCount = 1;
        let query = `SELECT * FROM books WHERE 1=1 `;

        //Filter
        if (req.query.available !== undefined) {
            const available = bookValidation.isValidAvailable(
                req.query.available,
            );
            query += ` AND available = $${paramsCount}`;
            values.push(available);
            paramsCount++;
        }

        query += " ORDER BY title";
        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        next(error);
    }
});

//Get single book and its full loan history
router.get("/:id", async (req, res, next) => {
    try {
        const id = bookValidation.isValidBookId(req.params.id);
        const result = await pool.query(
            `SELECT b.id, b.title, 
                COALESCE(
                    json_agg(
                        json_build_object(
                            'borrower_name', bw.name, 
                            'borrowed_at', l.borrowed_at, 
                            'returned_at', l.returned_at
                        ) ORDER BY l.borrowed_at ASC
                    ) FILTER (WHERE bw.name IS NOT NULL), 
                    '[]'::json
                ) as loans 
            FROM books b 
            LEFT JOIN loans l ON l.book_id = b.id
            LEFT JOIN borrowers bw ON bw.id = l.borrower_id
            WHERE b.id = $1 
            GROUP BY b.id`,
            [id],
        );

        if (result.rows.length === 0) {
            throw new NotFoundError(`Book not found.`);
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

//Create new book
router.post("/", async (req, res, next) => {
    try {
        const newBook = bookValidation.isValidBook(req.body);
        const result = await pool.query(
            `INSERT INTO books (title, author, genre) VALUES ($1, $2, $3) returning *`,
            [newBook.title, newBook.author, newBook.genre],
        );

        res.status(201).json({
            message: "New book created",
            book: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

export default router;
