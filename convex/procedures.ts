import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listByPatient = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    return await ctx.db
      .query("procedures")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    patientId: v.id("patients"),
    name: v.string(),
    date: v.string(),
    status: v.string(),
    cost: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("procedures", {
      ...args,
      createdBy: userId,
    });
  },
});

export const update = mutation({
  args: {
    procedureId: v.id("procedures"),
    name: v.string(),
    date: v.string(),
    status: v.string(),
    cost: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const { procedureId, ...data } = args;
    const procedure = await ctx.db.get(procedureId);
    if (!procedure || procedure.createdBy !== userId) {
      throw new Error("Procedure not found");
    }
    await ctx.db.patch(procedureId, data);
    return null;
  },
});

export const remove = mutation({
  args: { procedureId: v.id("procedures") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const procedure = await ctx.db.get(args.procedureId);
    if (!procedure || procedure.createdBy !== userId) {
      throw new Error("Procedure not found");
    }
    await ctx.db.delete(args.procedureId);
    return null;
  },
});
