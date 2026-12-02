import { Caller, calls } from "@/types/call";
import { Map } from "@/types/map";
import { RecordScene, scenes } from "@/types/scenes";
import { Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";

// generate simulation object
export function generateSimulation(
    {
        map
    }: {
        map: Map
    }
) {
    // generate scenes & timings (NOT STARTED)
    const simLength = 120; // seconds

    // 3 police units, 3 fd, 3 ambo
    const units: RecordUnit[] = [
        // police units
        {
            unitId: 1,
            callsign: "1P-01",
            department: "police",
            occupants: 3,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 2,
            callsign: "1P-02",
            department: "police",
            occupants: 2,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 3,
            callsign: "1P-03",
            department: "police",
            occupants: 4,
            status: "Stationed",
            location: [0, 0]
        },
        
        // ambulance units
        {
            unitId: 4,
            callsign: "1A-01",
            department: "ambulance",
            occupants: 2,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 5,
            callsign: "1A-02",
            department: "ambulance",
            occupants: 3,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 6,
            callsign: "1A-03",
            department: "ambulance",
            occupants: 2,
            status: "Stationed",
            location: [0, 0]
        },

        // fire department
        {
            unitId: 7,
            callsign: "1F-01",
            department: "fire",
            occupants: 4,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 8,
            callsign: "1F-02",
            department: "fire",
            occupants: 3,
            status: "Stationed",
            location: [0, 0]
        },
        {
            unitId: 9,
            callsign: "1F-03",
            department: "fire",
            occupants: 5,
            status: "Stationed",
            location: [0, 0]
        }
    ];

    // randomly generate scenes

    // avg scenes should be at 1.5/min
    const numScenes = Math.ceil(simLength / (60*1.5));
    const randomScenes: RecordScene[] = [];
    const randomCalls: Caller[] = [];

    const genScene = (iteration: number, time: number) => {
        // generate a new random scene
        const randomIndex = Math.floor(Math.random() * (scenes.length));
        const sceneValue = scenes[randomIndex];
        
        if (!sceneValue) return undefined;

        return {
            sceneId: iteration,
            type: sceneValue.type,
            startTime: time,
            units: [] 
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
    return {
        map: map,
        units: units,
        scenes: randomScenes,
        calls: randomCalls,
        cadLogs: [],
        secondsElapsed: 0,
        sceneTimings: [
            ...randomScenes.map(
                (value: RecordScene, index: number) => ([value.startTime, value] as [number, RecordScene])
            )
        ]
    } as Simulation;
}