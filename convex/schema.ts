import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  patients: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    phone: v.string(),
    dateOfBirth: v.string(),
    address: v.optional(v.string()),
    medicalHistory: v.optional(v.string()),
    allergies: v.optional(v.string()),
    createdBy: v.id("users"),
  })
    .index("by_created_by", ["createdBy"])
    .index("by_email", ["email"]),

  appointments: defineTable({
    patientId: v.id("patients"),
    date: v.string(),
    time: v.string(),
    type: v.string(),
    status: v.string(), // scheduled, completed, cancelled
    notes: v.optional(v.string()),
    createdBy: v.id("users"),
  })
    .index("by_patient", ["patientId"])
    .index("by_date", ["date"])
    .index("by_created_by", ["createdBy"]),

  procedures: defineTable({
    patientId: v.id("patients"),
    name: v.string(),
    date: v.string(),
    status: v.string(), // planned, completed, cancelled
    cost: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdBy: v.id("users"),
  })
    .index("by_patient", ["patientId"])
    .index("by_created_by", ["createdBy"]),

  notes: defineTable({
    patientId: v.id("patients"),
    content: v.string(),
    type: v.string(), // consultation, follow-up, general
    createdBy: v.id("users"),
  })
    .index("by_patient", ["patientId"])
    .index("by_created_by", ["createdBy"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
