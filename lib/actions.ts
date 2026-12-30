"use server";

import { db } from "@/lib/db";
import { evolutionsTable, scenesTable, simulationsTable, usersTable } from "@/db/schema";
import { newSession, delSession } from "@/lib/session";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { redirect } from "next/navigation";
import { bbox_convert } from "./bbox-convert";
import fs from 'fs';
import { FinishedSimulation, Simulation } from "@/types/simulation";
const tilerama = require("tilerama") as typeof import("tilerama");


export async function login(prev: any, data: FormData) {
    // extract form data
    const username = data.get("username") as string;
    const pwd = data.get("password") as string;

    // if either of the fields is missing, return error
    if (!username || !pwd) return { error: "Required fields were left blank." };

    // fetch user information from the database
    const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);

    if (!user) return { error: "Invalid credentials" }; 

    // compare the stored hashed password with the submitted pwd
    const passwordMatch = await bcrypt.compare(pwd, user.passwordHash);
    if (!passwordMatch) return { error: "Invalid credentials." };

    // generate a new session if all credentials match
    await newSession(user.user_id);
    redirect("/app");
};

// password requirements:
// min. 8 chars
// 1 capital char
// 1 special char
export async function register(prev: any, data: FormData) {
    // get form data
    // data fields: username, password, repeat-password
    const username = data.get("username") as string;
    const pwd = data.get("password") as string;
    const reppwd = data.get("reppassword") as string;
    
    // missing fields
    if (!username || !pwd || !reppwd) {
        return { error: "Required field(s) were left blank." };
    }

    // pwd and repeated pwd don't match
    if (pwd !== reppwd) {
        return { error: "Passwords do not match." };
    }

    // password checks
    if (pwd.length < 8) {
        return { error: "Your password doesn't meet the password length requirement (> 8 chars)." };
    }

    // regex search
    if (!/[A-Z]/.test(pwd)) {
        return { error: "Your password doesn't meet the password requirements (at least 1 capital character)." };
    }

    if (!/[!£$%^&*()\-_=+{}\[\]:;@'~#<,>./?|\\¬`¦]/.test(pwd)) {
        return { error: "Your password doesn't meet the password requirements (at least 1 special character)." };
    }

    // user already has wanted username
    const [check_user] = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
    if (check_user) {
        return { error: "This username is not available." };
    }

    // attempt to fetch salt_rounds from .env
    let salt_rounds: number = 10;
    try {
        const temp = process.env.SALT_ROUNDS;
        salt_rounds = parseInt(temp!); // attempt to parse
    } catch (err) {
        // if not found, warn using the default value
        console.warn("Error passing salt rounds: ", err);
        return { error: "There was an error saving your account." };
    }
    
    // hash and insert pwd into db
    const hash = await bcrypt.hash(pwd, salt_rounds);
    const user = await db.insert(usersTable)
        .values({ username: username, passwordHash: hash })
        .returning();

    // gen new session
    await newSession(user[0].user_id);
    redirect("/app");
}


// convert file graph to a MultiDirectedGraph
export async function osm_convert(location_name: string) {
    const graph = await tilerama.graph_from_pbf(`./data/${location_name}.osm.pbf`);
    return {
        graph: JSON.stringify(graph),
        bbox: bbox_convert(location_name) ?? [0, 0, 0, 0] // bounding box if defined else 0,0,0,0
    };
}


export async function fetch_file_contents(location: string) {
    const file = fs.readFileSync(location, "utf-8");
    if (!file) return undefined;

    return JSON.stringify({ contents: file });
}

// save simulation to database
export async function save_simulation(
    raw_info: string
) {
    console.log("Saving simulation..")
    const finsim = JSON.parse(raw_info) as FinishedSimulation;

    
    // check if user still exists
    const user = await db.select().from(usersTable).where(eq(usersTable.user_id, finsim.userId)).limit(1);
    if (!user) return { status: 0, error: "User not found." };

    // information to be stored
    
    // store simulation
    await db.insert(simulationsTable).values({
        sim_id: String(finsim.simId),
        user_id: finsim.userId,
        map_name: finsim.mapName,
        length: finsim.length,
        completed: true
    }).returning(); 

    // store the handled calls
    // unimplemented for now

    // stored handled scenes
    for (const scene of finsim.scenes) {
        // need to finish the FinishedSimulation type
        // need to update the table and push updates to neon for the extra info to be stored
        await db.insert(scenesTable).values({
            scene_id: scene.sceneId,
            sim_id: String(finsim.simId),
            type: scene.type,
            primary_response: scene.primary_response[0],
            secondary_response: scene.secondary_response[0],
            tertiary_response: scene.tertiary_response[0],
            startTime: scene.startTime,
            length: scene.length,
            longitude: String(scene.location[0]),
            latitude: String(scene.location[1]),
            completed: true,
            priority: 0,
        });

        for (const evolution of scene.evolutions) {
            await db.insert(evolutionsTable).values({
                evolution_id: `${scene.sceneId}.${evolution.startTime}`,
                scene_id: scene.sceneId,
                startTime: evolution.startTime,
                length: evolution.length
            });
        }
    }


    return {
        status: 1,
    };
}


// logout
export async function logout() {
    await delSession();
    redirect("/");
};
