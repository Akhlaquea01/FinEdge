import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserModel from '../models/userModel.js';
import { AppError } from '../middleware/errorHandler.js';

const SECRET_KEY = process.env.JWT_SECRET || 'finedge_default_jwt_secret';

export class UserService {
    static async registerUser({ name, email, password, role }) {
        // Check if user already exists
        const existingUser = await UserModel.findByEmail(email);
        if (existingUser) {
            throw new AppError('User already exists with this email', 400);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save new user via model
        const newUser = await UserModel.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        // Strip password before returning
        const { password: _, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }

    static async loginUser({ email, password }) {
        // Find user by email
        const user = await UserModel.findByEmail(email);
        if (!user) {
            throw new AppError('Invalid email or password', 401);
        }

        // Validate password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            throw new AppError('Invalid email or password', 401);
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            SECRET_KEY,
            { expiresIn: '1h' }
        );

        const { password: _, ...userWithoutPassword } = user;
        return { token, user: userWithoutPassword };
    }

    static async getAllUsers() {
        const users = await UserModel.findAll();
        return users.map(({ password, ...user }) => user);
    }

    static async getUserById(id) {
        const user = await UserModel.findById(id);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
}
