"use server";
import { Caller, calls } from "@/types/call";
import { RecordEvolution, RecordScene, scenes } from "@/types/scenes";
import { RecordUnit } from "@/types/units";
import { fetch_file_contents } from "./actions";
import { db } from "@/lib/db";
import { evolutionsTable, scenesTable, simulationsTable, usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { FinishedSimulation, SceneEvolution, Simulation } from "@/types/simulation";

// generate simulation object
export async function generateSimulation(
    {
        rawMap,
        user_id
    }: {
        rawMap: string;
        user_id: number;
    }
) {
    // parse map
    const map = JSON.parse(rawMap);

    // get random coordiantes for unit starting
    const getRandomCoords = (type: string) => {
        // amenities not fetched (called before fetching)
        if (!amenities) return { location_coords: [0, 0], location_name: "no amenities found" };

        // fetch amenities of correct type
        const relevantAmenities = Object.entries(amenities[map.name])
            .filter((amenity) => {
                if (amenity[1].type ===  type) return true;
                return false;
            })
            .map((amenity) => {
                return { coords: amenity[0]?.split("//") ?? ['0', '0'], name: amenity[1].name }
            });

        // get random amenity of correct type
        const index = Math.floor(Math.random() * relevantAmenities.length);
        const amenity = relevantAmenities[index];

        // parse long/lat
        return {
            location_coords: [
                parseFloat(amenity ? amenity.coords[0] : "0"),
                parseFloat(amenity ? amenity.coords[1] : "0")
            ],
            location_name:  amenity ? amenity.name : "none"
        }
    };

    const simLength = 60; // seconds

    // 3 police units, 3 fd, 3 ambo 
    // random unit locations
    const raw = await fetch_file_contents("./data/amenities.json");
    if (!raw) return undefined;

    const amenities = JSON.parse(JSON.parse(raw).contents) as Record<string, { id: string; type: string; name: string; }>[];
    const units: RecordUnit[] = [
        // police units
        {
            unitId: 1,
            callsign: "1P-01",
            department: "police",
            occupants: 3,
            status: "STATIONED",
            ...getRandomCoords("police"),
        },
        {
            unitId: 2,
            callsign: "1P-02",
            department: "police",
            occupants: 2,
            status: "STATIONED",
            ...getRandomCoords("police")
        },
        {
            unitId: 3,
            callsign: "1P-03",
            department: "police",
            occupants: 4,
            status: "STATIONED",
            ...getRandomCoords("police")
        },
        
        // ambulance units
        {
            unitId: 4,
            callsign: "1A-01",
            department: "ambulance",
            occupants: 2,
            status: "STATIONED",
            ...getRandomCoords("hospital")
        },
        {
            unitId: 5,
            callsign: "1A-02",
            department: "ambulance",
            occupants: 3,
            status: "STATIONED",
            ...getRandomCoords("hospital")
        },
        {
            unitId: 6,
            callsign: "1A-03",
            department: "ambulance",
            occupants: 2,
            status: "STATIONED",
            ...getRandomCoords("hospital")
        },

        // fire department
        {
            unitId: 7,
            callsign: "1F-01",
            department: "fire",
            occupants: 4,
            status: "STATIONED",
            ...getRandomCoords("fire_station") 
        },
        {
            unitId: 8,
            callsign: "1F-02",
            department: "fire",
            occupants: 3,
            status: "STATIONED",
            ...getRandomCoords("fire_station") 
        },
        {
            unitId: 9,
            callsign: "1F-03",
            department: "fire",
            occupants: 5,
            status: "STATIONED",
            ...getRandomCoords("fire_station") 
        }
    ];

    // randomly generate scenes

    // avg scenes should be at 1.5/min
    const numScenes = Math.ceil(simLength / (60*1.5));
    const randomScenes: RecordScene[] = [];
    const randomCalls: Caller[] = [];

    // gen coordinates
    // bbox (west, south, east, north)
    const genCoordinates = (bbox: [number, number, number, number]) => {
        const random_x = Math.random();
        const random_y = Math.random();

        const coordinates = [
            bbox[0] + random_x * (bbox[2] - bbox[0]),
            bbox[1] + random_y * (bbox[3] - bbox[1])
        ]; // x, y
        return coordinates;
    }
    const genScene = (iteration: number, time: number) => {
        // generate a new random scene
        const randomIndex = Math.floor(Math.random() * (scenes.length));
        const sceneValue = scenes[randomIndex];
        
        if (!sceneValue) return undefined;

        // generate any evolutions
        const scene_volatility = Math.random();
        const evolutions: [RecordEvolution, number][] = []; // [evolution, evolutionTime]
        for (const evolution of sceneValue.evolutions) {
            const rand = Math.random();
            if (rand <= scene_volatility) {
                evolutions.push(
                    [evolution, Math.floor(Math.random() * sceneValue.avgDuration)]
                );
            }
        }

        return {
            simId: 1,
            sceneId: iteration,
            type: sceneValue.type,
            primary_response: sceneValue.primary_response,
            secondary_response: sceneValue.secondary_response,
            tertiary_response: sceneValue.tertiary_response,
            startTime: time,
            length: sceneValue.avgDuration,
            progress: 0,
            status: "Unresolved",
            units: [],
            location: genCoordinates(map.bbox),
            evolutions: evolutions.map((evolution, index) => {
                return {
                    ...evolution[0],
                    evolution_id: index,
                    start_time: evolution[1],

                } as SceneEvolution
            }),
            evolveProb: scene_volatility,
            triggered_evolution_ids: []
        } as RecordScene;
    };


    const genCaller = (iteration: number, time: number) => {
        // generate random caller
        const randomIndex = Math.floor(Math.random() * (calls.length));
        const callerValue = calls[randomIndex];
        
        if (!callerValue) return undefined;

        return {
            callerId: iteration,
            ...callerValue,
            startTime: time,
            latestResponseId: -1,
            lastResponseTime: 0,
            callType: callerValue.type,
            location: [0, 0],
            transcript: [],
            responses: callerValue.responses,
            hungUp: false
        } as Caller;
    };

    for (let i = 0; i <= numScenes; i++) { // iterate numScenes times
        
        // gen random start time
        const randomSecs = Math.floor(Math.random() * 60);
        const totalRandomTime = i * 60 + randomSecs;
        
        // generate a new scene or call (50/50)
        const callerOrScene = Math.floor(Math.random() * 2);
        switch (callerOrScene) {
            case 0:
                // gen scene
                const scene = genScene(i, totalRandomTime);
                scene ?  randomScenes.push(scene) : null;

                break;

                
            case 1:
                // gen caller
                const caller = genCaller(i, totalRandomTime);
                caller ? randomCalls.push(caller) : null;

                break;

            default:
                continue;
        }
    };

    // return actual simulation object
    const val = {
        simId: parseFloat(`${new Date().getTime()}.${user_id}`),
        userId: user_id,
        map: map,
        units: units,
        scenes: randomScenes,
        calls: randomCalls,
        cadLogs: [],
        secondsElapsed: 0,
        sceneTimings: [
            ...randomScenes.map(
                (value: RecordScene, index: number) => ({ time: value.startTime, id: value.sceneId })
            )
        ],
        config: {
            speedup: 20
        }
    } as Simulation;
    return val;
}




// save simulation to database
export async function save_simulation(
    raw_info: string
) {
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
        const db_scene = await db.insert(scenesTable).values({
            sim_id: String(finsim.simId),
            scene_index: scene.sceneId,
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
        }).returning();

        for (const evolution of scene.evolutions) {
            await db.insert(evolutionsTable).values({
                evolution_id: `${finsim.simId}.${scene.sceneId}.${evolution.start_time}`,
                scene_id: db_scene[0].scene_id,
                startTime: evolution.start_time,
                length: evolution.avgDuration
            });
        }
    }


    return {
        status: 1,
    };
}
