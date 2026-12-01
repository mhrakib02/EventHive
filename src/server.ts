import app from "./app";
import pool from "./config/db";
import env from "./config/env";

const port = env.PORT;

pool.connect()
    .then((client) => {
        console.log("Database connected successfully");
        client.release();

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error);
    });