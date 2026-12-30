import { Caller, calls } from "@/types/call";
import { Map } from "@/types/map";
import { RecordScene, scenes } from "@/types/scenes";
import { Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";
import { fetch_file_contents } from "./actions";
import { Manrope } from "next/font/google";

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
            evolveProb: Math.random()
        } as RecordScene;
    };


    const genCaller = (iteration: number, time: number) => {
        // generate random caller
        const randomIndex = Math.floor(Math.random() * (calls.length));
        const callerValue = calls[randomIndex];
        
        if (!callerValue) return undefined;

        return {
            callerId: iteration,
            callType: callerValue.type,
            location: [0, 0],
            transcript: [],
            responses: callerValue.responses,
            hungUp: false
        };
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
                const scene = genScene(i, 0);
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
            speedup: 10
        }
    } as Simulation;
    return val;
}