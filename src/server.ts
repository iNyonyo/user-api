
import express from "express";
import userRoutes from "./routes/index.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(express.json());

app.use("/api", userRoutes);

app.use("/api/auth", authRoutes);


app.use((_request, response) => {
    return response.status(404).json({
        message: "Route not found"
    });
});


app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    if (error instanceof SyntaxError && "body" in error) {
        return response.status(400).json({
            message: "Invalid JSON"
        });
    }

    return response.status(500).json({
        message: "Internal server error"
    });
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});