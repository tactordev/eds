import { RecordUnit } from "./units";
import { Caller } from "./call";

export interface RecordScene {
    sceneId: number;
    type: SceneType;
    startTime: number;
    units: RecordUnit[];
}

export interface Record extends RecordScene {
    simId: number;
    location: number[];
    status: string;
    evolveProb: number;
}

export interface CallerInitiatedRecord extends Record {
    caller: Caller;
    callerTranscriptId: number;
}

export type SceneLocationTypes = "park" | "air" | "sea" | "store" | "bank" | "residential" | "business";
export type SceneType = 
    "robbery" | "domestic" | "reckless driving" | "battery" |
    "arson" | "fire" | "brush fire" | "broken bone" | "seizure" |
    "serious injury" | "burn wound";

interface RecordEvolution {
    locationType: SceneLocationTypes;
    title: string;
    description: string;
    avgDuration: number; // seconds
}
export interface RecordStore {
    locationType: "park" | "air" | "sea" | "store" | "bank" | "residential" | "business";
    evolutions: RecordEvolution[];
    type: SceneType;
    title: string;
    description: string;
    avgDuration: number; // seconds
};



// all the different types of scenes;
export const scenes: RecordStore[] = [
    
];