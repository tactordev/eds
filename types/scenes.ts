import { RecordUnit } from "./units";
import { Caller } from "./call";

export interface RecordScene {
    simId: number;
    sceneId: number;
    type: SceneType;
    primary_response: ("police" | "fire" | "ambulance")[];
    secondary_response: ("police" | "fire" | "ambulance")[];
    tertiary_response: ("police" | "fire" | "ambulance")[];
    startTime: number;
    length: number;
    progress: number;
    status: string;
    units: RecordUnit[];
    location: number[];
    evolveProb: number;
    caller?: Caller;
    callerTranscriptId?: number;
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
    primary_response: ("police" | "fire" | "ambulance")[];
    secondary_response: ("police" | "fire" | "ambulance")[];
    tertiary_response: ("police" | "fire" | "ambulance")[];
    title: string;
    description: string;
    avgDuration: number; // seconds
};



// all the different types of scenes;
export const scenes: RecordStore[] = [
    {
        locationType: "park",
        type: "broken bone",
        primary_response: ["ambulance"],
        secondary_response: ["fire"],
        tertiary_response: ["police"],
        title: "Fall with suspected broken bone",
        description: "A caller reports that a visitor has fallen on a park path and cannot stand. The injured person's exact injury is not confirmed.",
        avgDuration: 420,
        evolutions: [
            {
                locationType: "park",
                title: "Injury appears more serious",
                description: "The injured person reports increasing pain and cannot move the affected limb. An ambulance is required to assess and treat them.",
                avgDuration: 240
            },
            {
                locationType: "park",
                title: "Access route obstructed",
                description: "The ambulance cannot reach the casualty directly because the path is blocked. Responders need to identify a suitable access point.",
                avgDuration: 240
            },
            {
                locationType: "park",
                title: "Casualty becomes distressed",
                description: "The casualty is becoming distressed while waiting for help. The caller needs reassurance and clear instructions.",
                avgDuration: 180
            }
        ]
    },
    {
        locationType: "store",
        type: "seizure",
        primary_response: ["ambulance"],
        secondary_response: ["fire"],
        tertiary_response: ["police"],
        title: "Person having seizure in store",
        description: "A shop employee reports that a customer has collapsed and is having a seizure. The caller is unsure how long it has been happening and whether the person has a medical history.",
        avgDuration: 420,
        evolutions: [
            {
                locationType: "store",
                title: "Seizure continues",
                description: "The seizure has not stopped and staff are becoming concerned. The caller may need guidance to keep the person safe and monitor their condition.",
                avgDuration: 180
            },
            {
                locationType: "store",
                title: "Breathing concern after seizure",
                description: "The person is no longer convulsing but appears to be having difficulty breathing. The medical priority has increased.",
                avgDuration: 240
            },
            {
                locationType: "store",
                title: "Second person becomes unwell",
                description: "A bystander is distressed and feels faint. Staff request advice while the original patient is being monitored.",
                avgDuration: 240
            }
        ]
    },
    {
        locationType: "business",
        type: "serious injury",
        primary_response: ["ambulance"],
        secondary_response: ["fire"],
        tertiary_response: ["police"],
        title: "Serious injury at workplace",
        description: "A worker has suffered a serious injury at a business premises. The caller reports significant bleeding but cannot confirm the full extent of the injury.",
        avgDuration: 600,
        evolutions: [
            {
                locationType: "business",
                title: "Bleeding worsens",
                description: "The caller reports that bleeding has increased. Immediate first-aid guidance and urgent ambulance attendance are needed.",
                avgDuration: 180
            },
            {
                locationType: "business",
                title: "Hazard at incident site",
                description: "A piece of machinery or equipment may still present a danger to the casualty and responders. The scene needs to be made safe.",
                avgDuration: 300
            },
            {
                locationType: "business",
                title: "Additional casualty reported",
                description: "A second worker may also have been injured while trying to help. The incident may require additional medical resources.",
                avgDuration: 300
            }
        ]
    },
    {
        locationType: "residential",
        type: "burn wound",
        primary_response: ["ambulance"],
        secondary_response: ["fire"],
        tertiary_response: ["police"],
        title: "Burn injury at residential property",
        description: "A caller reports that a person has suffered a burn in a home. The source and severity of the burn are unclear, and the caller needs immediate first-aid guidance.",
        avgDuration: 480,
        evolutions: [
            {
                locationType: "residential",
                title: "Burn assessed as more severe",
                description: "Further information suggests the burn is more extensive than first reported. An ambulance response is required.",
                avgDuration: 240
            },
            {
                locationType: "residential",
                title: "Ongoing hazard identified",
                description: "The source of heat or electricity may still be active. The caller needs to keep clear while responders make the scene safe.",
                avgDuration: 240
            },
            {
                locationType: "residential",
                title: "Second person affected",
                description: "Another occupant reports a minor burn while trying to help. Responders should account for both people.",
                avgDuration: 240
            }
        ]
    }
];