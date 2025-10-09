"use node";

import bcrypt from "bcryptjs";
import { v } from "convex/values";
import jwt from "jsonwebtoken";
import { mutation, query } from "./_generated/server";

// JWT secret - in production, this should be an environment variable
const JWT_SECRET = process.env.JWT_SECRET || "momentum-app-secret-key-2024";

export const register = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    password: v.string(),
    timezone: v.string(),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Hash the password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(args.password, saltRounds);

    const now = Date.now();
    const userId = await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash,
      timezone: args.timezone,
      avatar: args.avatar,
      preferences: {
        theme: "light",
        notifications: true,
        language: "en",
      },
      createdAt: now,
      updatedAt: now,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId, email: args.email },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return {
      userId,
      token,
      user: {
        id: userId,
        email: args.email,
        name: args.name,
        timezone: args.timezone,
        avatar: args.avatar,
      },
    };
  },
});

export const login = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(args.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error("Invalid email or password");
    }

    // Update last login time
    const now = Date.now();
    await ctx.db.patch(user._id, {
      lastLoginAt: now,
      updatedAt: now,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return {
      userId: user._id,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        timezone: user.timezone,
        avatar: user.avatar,
      },
    };
  },
});

// Keep the original createUser for backward compatibility (without password)
export const createUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    timezone: v.string(),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    const now = Date.now();
    return await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: "", // Empty password hash for backward compatibility
      timezone: args.timezone,
      avatar: args.avatar,
      preferences: {
        theme: "light",
        notifications: true,
        language: "en",
      },
      createdAt: now,
      updatedAt: now,
    });
  },
});

// JWT verification helper
export const verifyToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    try {
      const decoded = jwt.verify(args.token, JWT_SECRET) as { userId: string; email: string };
      const user = await ctx.db.get(decoded.userId as any);
      
      if (!user || !('email' in user)) {
        return null;
      }

      return {
        userId: user._id,
        email: user.email,
        name: user.name,
        timezone: user.timezone,
        avatar: user.avatar,
      };
    } catch (error) {
      return null;
    }
  },
});

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

export const getUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});