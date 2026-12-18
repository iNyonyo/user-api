
import type { Request, Response } from "express";
import { db } from "../db/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

type UserInput = {
    name: string;
    email: string;
    username: string;
    password: string;
};

type LoginInput = {
    email: string;
    password: string;
};

function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

function isUserInput(body: unknown): body is UserInput {
    if (typeof body !== "object" || body === null) {
        return false;
    }

    return (
        "name" in body &&
        typeof body.name === "string" &&
        body.name.trim().length > 0 &&

        "email" in body &&
        typeof body.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) &&

        "username" in body &&
        typeof body.username === "string" &&
        body.username.trim().length > 0 &&

        "password" in body &&
        typeof body.password === "string" &&
        body.password.length >= 8
    );
}

function isLoginInput(body: unknown): body is LoginInput {
    if (typeof body !== "object" || body === null) {
        return false;
    }

    return (
        "email" in body &&
        typeof body.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) &&

        "password" in body &&
        typeof body.password === "string" &&
        body.password.length > 0
    );
}

class UserController {

    getAllUser = async (_request: Request, response: Response) => {
        try {
            const users = await db.orm.public.User.all();

            const safeUsers = users.map(({ password, ...user }) => user);

            return response.status(200).json({
                message: "Users retrieved successfully",
                data: safeUsers
            });
        } catch {
            return response.status(500).json({
                message: "Failed to retrieve users"
            });
        }
    };

    getUser = async (
        request: Request<{ id: string }>,
        response: Response
    ) => {
        try {
            const id = Number(request.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return response.status(400).json({
                    message: "Invalid user ID"
                });
            }

            const user = await db.orm.public.User
                .whereUnique({ id })
                .first();

            if (!user) {
                return response.status(404).json({
                    message: "User not found"
                });
            }

            const { password, ...safeUser } = user;

            return response.status(200).json({
                message: "User retrieved successfully",
                data: safeUser
            });
        } catch {
            return response.status(500).json({
                message: "Failed to retrieve user"
            });
        }
    };

    createUser = async (_request: Request, response: Response) => {
        try {
            const body: unknown = _request.body;

            if (!isUserInput(body)) {
                return response.status(400).json({
                    message: "Invalid user details"
                });
            }

            const email = normalizeEmail(body.email);

            const existingEmail = await db.orm.public.User
                .where({ email })
                .first();

            if (existingEmail) {
                return response.status(409).json({
                    message: "Email is already taken"
                });
            }

            const existingUsername = await db.orm.public.User
                .where({ username: body.username })
                .first();

            if (existingUsername) {
                return response.status(409).json({
                    message: "Username is already taken"
                });
            }

            const salt = await bcrypt.genSalt(10);

            const hashedPassword = await bcrypt.hash(body.password, salt);


            const user = await db.orm.public.User.create({
                name: body.name,
                email,
                username: body.username,
                password: hashedPassword
            });

            const { password, ...safeUser } = user;

            return response.status(201).json({
                message: "User Created",
                data: safeUser
            });
        } catch {
            return response.status(500).json({
                message: "Failed to create user"
            });
        }
    };


    loginUser = async (request: Request, response: Response) => {
        try {
            const body: unknown = request.body;

            if (!isLoginInput(body)) {
                return response.status(400).json({
                    message: "Invalid login details"
                });
            }

            const email = normalizeEmail(body.email);

            const user = await db.orm.public.User
                .where({ email })
                .first();

            if (!user) {
                return response.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const passwordMatches = await bcrypt.compare(
                body.password,
                user.password
            );

            if (!passwordMatches) {
                return response.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const secret = process.env["JWT_SECRET"];

            if (!secret) {
                return response.status(500).json({
                    message: "JWT secret is not configured"
                });
            }

            const token = jwt.sign(
                { userId: user.id },
                secret,
                { expiresIn: "1h" }
            );

            const { password, ...safeUser } = user;

            return response.status(200).json({
                message: "Login successful",
                token,
                data: safeUser
            });
        } catch {
            return response.status(500).json({
                message: "Failed to log in"
            });
        }
    };

    updateUser = async (
        request: Request<{ id: string }>,
        response: Response
    ) => {
        try {
            const id = Number(request.params.id);
            const body: unknown = request.body;

            if (!Number.isInteger(id) || id <= 0) {
                return response.status(400).json({
                    message: "Invalid user ID"
                });
            }

            if (!isUserInput(body)) {
                return response.status(400).json({
                    message: "Invalid user details"
                });
            }

            const email = normalizeEmail(body.email);

            const salt = await bcrypt.genSalt(10);

            const hashedPassword = await bcrypt.hash(body.password, salt);


            const existingUser = await db.orm.public.User
                .whereUnique({ id })
                .first();

            if (!existingUser) {
                return response.status(404).json({
                    message: "User not found"
                });
            }

            const emailTaken = await db.orm.public.User
                .where({ email })
                .first();

            if (emailTaken && emailTaken.id !== id) {
                return response.status(409).json({
                    message: "Email is already taken"
                });
            }

            const usernameTaken = await db.orm.public.User
                .where({ username: body.username })
                .first();

            if (usernameTaken && usernameTaken.id !== id) {
                return response.status(409).json({
                    message: "Username is already taken"
                });
            }

            await db.orm.public.User
                .whereUnique({ id })
                .update({
                    name: body.name,
                    email,
                    username: body.username,
                    password: hashedPassword
                });

            const updatedUser = await db.orm.public.User
                .whereUnique({ id })
                .first();

            if (!updatedUser) {
                return response.status(404).json({
                    message: "User not found"
                });
            }

            const { password, ...safeUser } = updatedUser;

            return response.status(200).json({
                message: "User Updated",
                data: safeUser
            });
        } catch {
            return response.status(500).json({
                message: "Failed to update user"
            });
        }
    };

    deleteUser = async (
        request: Request<{ id: string }>,
        response: Response
    ) => {
        try {
            const id = Number(request.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return response.status(400).json({
                    message: "Invalid user ID"
                });
            }

            const existingUser = await db.orm.public.User
                .whereUnique({ id })
                .first();

            if (!existingUser) {
                return response.status(404).json({
                    message: "User not found"
                });
            }

            await db.orm.public.User
                .whereUnique({ id })
                .delete();

            return response.status(200).json({
                message: "User deleted successfully"
            });
        } catch {
            return response.status(500).json({
                message: "Failed to delete user"
            });
        }
    };
}

export default new UserController();