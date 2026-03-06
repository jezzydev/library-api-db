import express from "express";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import bookRoutes from "./routes/books.js";
import borrowerRoutes from "./routes/borrowers.js";
import loanRoutes from "./routes/loans.js";
import { testConnection } from "../task-api-db/config/db.js";

const PORT = process.env.PORT || 8000;
const app = new express();

testConnection().catch((err) => {
    console.log("Failed to connect to the database.", err);
    process.exit(1);
});

//Middlewares
app.use(express.json());
app.use(logger);

//Routes
app.use("/api/books", bookRoutes);
app.use("/api/borrowers", borrowerRoutes);
app.use("/api/loans", loanRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Route not found." });
});

//Error handler
app.use(errorHandler);

app.listen(PORT, () => console.log(`Server started at port ${PORT}`));
