const errorHandler = (err, req, res, next) => {
    console.log("Error:", err);

    //PostgreSQL Error Codes
    if (err.code === "23505") {
        //Unique constraint violation
        const column = err.detail?.match(/Key \((\w+)\)/)?.[1]; //extracts "email"
        const message = column
            ? `${column} already exists.`
            : "Duplicate entry. Record already exists.";
        return res.status(409).json({
            error: message,
        });
    }

    if (err.code === "23503") {
        //Foreign key violation
        return res.status(400).json({
            error: "Referenced record does not exist.",
        });
    }

    if (err.code === "22P02") {
        //Invalid text representation
        return res.status(400).json({
            error: "Invalid data format.",
        });
    }

    res.status(err.status || 500).json({
        message: err.message || "Interal Server Error",
    });
};

export default errorHandler;
