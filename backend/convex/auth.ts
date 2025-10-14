import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Simple hash function (for demo purposes - in production use proper authentication)
async function hashPassword(password: string): Promise<string> {
  // This is a simple hash - in production, consider using Convex Auth
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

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
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    const passwordHash = await hashPassword(args.password);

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

    // Simple token generation (in production, use proper JWT library in actions)
    const token = `${userId}-${Date.now()}`;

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
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (!user) {
      throw new Error("Invalid email or password");
    }

    if (!user.passwordHash) {
      throw new Error("This account was created without a password. Please contact support.");
    }

    const isValidPassword = await verifyPassword(args.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error("Invalid email or password");
    }

    const now = Date.now();
    await ctx.db.patch(user._id, {
      lastLoginAt: now,
      updatedAt: now,
    });

    const token = `${user._id}-${Date.now()}`;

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
      passwordHash: undefined,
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