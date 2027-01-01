import { integer, boolean, text, pgTable, varchar } from "drizzle-orm/pg-core";


// Table to store user data (logins)
export const usersTable = pgTable("users", {
    user_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    username: varchar({ length: 255 }).notNull(),
    passwordHash: varchar({ length: 255 }).notNull(),
});


// Table to store past simulations
export const simulationsTable = pgTable("simulations", {
    sim_id: text().primaryKey(),
    user_id: integer("user_id").references(() => usersTable.user_id).notNull(),
    map_name: text().notNull(),
    length: integer().notNull(),
    completed: boolean().notNull()
});

// Table to store interactions between trainee and callers
// Linked to a specific simulation, scene and log
export const callsTable = pgTable("calls", {
    call_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sim_id: text("sim_id").references(() => simulationsTable.sim_id),
    startTime: integer().notNull(),
    length: integer().notNull(),
    type: integer().notNull(),
    completed: boolean().notNull()
});

// Table to store scene information, linked to a specific simulation
export const scenesTable = pgTable("scenes", {
    scene_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sim_id: text("sim_id").references(() => simulationsTable.sim_id),
    scene_index: integer().notNull(),
    type: text().notNull(),
    primary_response: text().notNull(),
    secondary_response: text().notNull(),
    tertiary_response: text().notNull(),
    startTime: integer().notNull(),
    length: integer().notNull(),
    longitude: text().notNull(),
    latitude: text().notNull(),
    priority: integer().notNull(),
    completed: boolean().notNull()
});

// table to store evolutions of a scene
export const evolutionsTable = pgTable("evolutions", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    evolution_id: text().unique(),
    scene_id: integer("scene_id").references(() => scenesTable.scene_id),
    startTime: integer().notNull(),
    length: integer().notNull()
});

// Table to store CAD logs created by a trainee
// Linked to its specific simulation, scene and (optional call)
const logsTable = pgTable("logs", {
    log_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sim_id: text("sim_id").references(() => simulationsTable.sim_id),
    call_id: integer("call_id").references(() => callsTable.call_id),
    scene_id: integer("scene_id").references(() => scenesTable.scene_id)
});

// Table to store forms that the trainee completes within a CAD log
const formsTable = pgTable("forms", {
    form_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    log_id: integer("log_id").references(() => logsTable.log_id),
    type: text().notNull()
});

// Table to store the fields within specific forms
const fieldsTable = pgTable("fields", {
    field_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
    value: text().notNull(),
    form_id: integer("form_id").references(() => formsTable.form_id)
});


// Table to store faults from a specific simulation which is then used to influence the
//- overview generation algorithm
const faultsTable = pgTable("faults", {
    fault_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    call_id: integer("call_id").references(() => callsTable.call_id),
    scene_id: integer("scene_id").references(() => scenesTable.scene_id),
    log_id: integer("log_id").references(() => logsTable.log_id),
    severity: integer().notNull(),
    description: text().notNull()
});
