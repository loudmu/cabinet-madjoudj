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
      .query("appointments")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .collect();
  },
});

export const listUpcoming = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    const appointments = await ctx.db
      .query("appointments")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .order("desc")
      .collect();
    
    const today = new Date().toISOString().split("T")[0];
    return appointments.filter(
      (apt) => apt.date >= today && apt.status === "scheduled"
    );
  },
});

export const create = mutation({
  args: {
    patientId: v.id("patients"),
    date: v.string(),
    time: v.string(),
    type: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("appointments", {
      ...args,
      status: "scheduled",
      createdBy: userId,
    });
  },
});

export const updateStatus = mutation({
  args: {
    appointmentId: v.id("appointments"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment || appointment.createdBy !== userId) {
      throw new Error("Appointment not found");
    }
    await ctx.db.patch(args.appointmentId, { status: args.status });
    return null;
  },
});

export const remove = mutation({
  args: { appointmentId: v.id("appointments") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const appointment = await ctx.db.get(args.appointmentId);
    if (!appointment || appointment.createdBy !== userId) {
      throw new Error("Appointment not found");
    }
    await ctx.db.delete(args.appointmentId);
    return null;
  },
});
