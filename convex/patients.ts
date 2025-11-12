import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    return await ctx.db
      .query("patients")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    const patient = await ctx.db.get(args.patientId);
    if (!patient || patient.createdBy !== userId) {
      return null;
    }
    return patient;
  },
});

export const create = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    phone: v.string(),
    dateOfBirth: v.string(),
    address: v.optional(v.string()),
    medicalHistory: v.optional(v.string()),
    allergies: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("patients", {
      ...args,
      createdBy: userId,
    });
  },
});

export const update = mutation({
  args: {
    patientId: v.id("patients"),
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    phone: v.string(),
    dateOfBirth: v.string(),
    address: v.optional(v.string()),
    medicalHistory: v.optional(v.string()),
    allergies: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const { patientId, ...data } = args;
    const patient = await ctx.db.get(patientId);
    if (!patient || patient.createdBy !== userId) {
      throw new Error("Patient not found");
    }
    await ctx.db.patch(patientId, data);
    return null;
  },
});

export const remove = mutation({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const patient = await ctx.db.get(args.patientId);
    if (!patient || patient.createdBy !== userId) {
      throw new Error("Patient not found");
    }
    await ctx.db.delete(args.patientId);
    return null;
  },
});
