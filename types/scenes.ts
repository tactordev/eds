import { RecordUnit } from "./units";
import { Caller } from "./call";
import { SceneEvolution } from "./simulation";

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
    evolutions: SceneEvolution[];
    evolveProb: number;
    triggered_evolution_ids: number[];
    caller?: Caller;
    callerTranscriptId?: number;
}

export type SceneLocationTypes = "park" | "store" | "bank" | "residential" | "business";
export type SceneType = 
    "robbery" | "domestic" | "reckless driving" | "battery" |
    "arson" | "fire" | "brush fire" | "broken bone" | "seizure" |
    "serious injury" | "burn wound";

export interface RecordEvolution {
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
    },
    {
        locationType: "bank",
        type: "robbery",
        primary_response: ["police"],
        secondary_response: ["ambulance"],
        tertiary_response: ["fire"],
        title: "Bank robbery in progress",
        description: "A silent alarm has been triggered at a bank branch. A staff member on an open line reports a suspect demanding cash from the counter and threatening employees.",
        avgDuration: 600,
        evolutions: [
            {
                locationType: "bank",
                title: "Weapon sighted",
                description: "A teller whispers that the suspect has pulled a weapon from their bag. Dispatcher must upgrade priority, warn approaching units, and establish a safe cordon.",
                avgDuration: 300
            },
            {
                locationType: "bank",
                title: "Suspect fleeing on foot",
                description: "The suspect has bolted out the rear exit toward nearby alleys. Dispatcher must relay direction of travel and coordinate containment units.",
                avgDuration: 240
            },
            {
                locationType: "bank",
                title: "Employee injured during confrontation",
                description: "A security guard was struck while trying to lock the door and is bleeding from the head. An ambulance response is now required once the scene is secured.",
                avgDuration: 300
            }
        ]
    },
    {
        locationType: "residential",
        type: "domestic",
        primary_response: ["police"],
        secondary_response: ["ambulance"],
        tertiary_response: ["fire"],
        title: "Domestic disturbance reported",
        description: "A neighbour calls to report shouting and crashing sounds coming from an adjacent property. It is unknown who is inside or whether anyone has been injured.",
        avgDuration: 540,
        evolutions: [
            {
                locationType: "residential",
                title: "Line disconnected after scream",
                description: "The caller heard a loud crash followed by screaming before the background went quiet. Units need to be upgraded to immediate response and advised of heightened risk.",
                avgDuration: 240
            },
            {
                locationType: "residential",
                title: "Child present inside property",
                description: "The caller confirms a young child lives at the address and may be trapped inside with the aggressor. Safeguarding and rapid entry considerations apply.",
                avgDuration: 300
            },
            {
                locationType: "residential",
                title: "Suspect locks themselves in with victim",
                description: "The aggressor has barricaded the front door and refuses to let the occupant leave. Dispatcher must request additional units and prepare for a standoff.",
                avgDuration: 360
            }
        ]
    },
    {
        locationType: "business",
        type: "reckless driving",
        primary_response: ["police"],
        secondary_response: ["ambulance"],
        tertiary_response: ["fire"],
        title: "Reckless driver near commercial district",
        description: "Multiple callers report a vehicle swerving aggressively between lanes and mounting the kerb outside a busy office district.",
        avgDuration: 420,
        evolutions: [
            {
                locationType: "business",
                title: "Near miss with pedestrians",
                description: "The vehicle sped through a pedestrian crossing, forcing several people to jump out of the way. Dispatcher needs to redirect units to intercept before a collision occurs.",
                avgDuration: 180
            },
            {
                locationType: "business",
                title: "Vehicle collides with parked cars",
                description: "The driver has sideswiped two vehicles and is still attempting to drive off with visible front-end damage. Fire/ambulance should be placed on standby for possible entrapment or injury.",
                avgDuration: 300
            },
            {
                locationType: "business",
                title: "Driver flees scene on foot",
                description: "The vehicle has come to a halt and the driver is running toward a nearby car park. Dispatcher must update units with suspect clothing description and last known direction.",
                avgDuration: 240
            }
        ]
    },
    {
        locationType: "store",
        type: "battery",
        primary_response: ["police"],
        secondary_response: ["ambulance"],
        tertiary_response: ["fire"],
        title: "Assault reported at retail store",
        description: "Store security reports a physical altercation between two customers near the entrance. One person is pinned against the display shelves.",
        avgDuration: 480,
        evolutions: [
            {
                locationType: "store",
                title: "Victim knocked unconscious",
                description: "The victim hit their head on the tiled floor and is no longer responding. Dispatcher must immediately add an ambulance and issue airway-check guidance to staff.",
                avgDuration: 300
            },
            {
                locationType: "store",
                title: "Bystanders getting involved",
                description: "The fight has escalated as friends of both parties jump in. Additional police units are needed to regain control of the crowd.",
                avgDuration: 240
            },
            {
                locationType: "store",
                title: "Suspect refuses to drop improvised weapon",
                description: "The aggressor has grabbed a heavy bottle from a nearby shelf and is threatening staff. Responding units must be warned before entering.",
                avgDuration: 240
            }
        ]
    },
    {
        locationType: "business",
        type: "arson",
        primary_response: ["fire"],
        secondary_response: ["police"],
        tertiary_response: ["ambulance"],
        title: "Suspected arson at rear of premises",
        description: "A passing delivery driver reports thick black smoke coming from bins stacked against the back wall of a commercial unit. A person was seen running from the alley.",
        avgDuration: 660,
        evolutions: [
            {
                locationType: "business",
                title: "Flames spreading to main roof",
                description: "The fire has caught the wooden eaves and is moving rapidly toward the main building. Dispatcher must dispatch an additional fire appliance immediately.",
                avgDuration: 360
            },
            {
                locationType: "business",
                title: "Suspect spotted returning to scene",
                description: "Staff report a person matching the earlier description watching from across the street with a fuel canister. Police must be prioritised to intercept and secure the evidence.",
                avgDuration: 240
            },
            {
                locationType: "business",
                title: "Staff member unaccounted for",
                description: "A night-shift cleaner is believed to still be inside the rear storage area. The incident escalates to a life-risk rescue requiring ambulance attendance on scene.",
                avgDuration: 360
            }
        ]
    },
    {
        locationType: "residential",
        type: "fire",
        primary_response: ["fire"],
        secondary_response: ["ambulance"],
        tertiary_response: ["police"],
        title: "House fire with smoke visible",
        description: "A resident calls reporting thick smoke pouring from the kitchen after a cooker caught alight. They are trying to gather their family to evacuate.",
        avgDuration: 600,
        evolutions: [
            {
                locationType: "residential",
                title: "Occupant trapped upstairs",
                description: "An elderly resident cannot get down the stairs due to heavy smoke. Dispatcher must keep the caller on the line for survival guidance and alert fire crews to a confirmed rescue.",
                avgDuration: 360
            },
            {
                locationType: "residential",
                title: "Risk of spread to neighbouring terrace",
                description: "Heat is cracking the upstairs windows and smoke is now seeping through the loft of the adjoining house. Police are needed for street evacuation and crowd control.",
                avgDuration: 300
            },
            {
                locationType: "residential",
                title: "Smoke inhalation reported",
                description: "A neighbour who tried to kick in the front door is coughing heavily and struggling to catch their breath outside. Urgent ambulance assessment is required.",
                avgDuration: 240
            }
        ]
    },
    {
        locationType: "park",
        type: "brush fire",
        primary_response: ["fire"],
        secondary_response: ["police"],
        tertiary_response: ["ambulance"],
        title: "Fast-moving brush fire in park",
        description: "A dog walker reports dry undergrowth burning near the southern boundary of the park. Moderate wind is pushing smoke across the footpath.",
        avgDuration: 540,
        evolutions: [
            {
                locationType: "park",
                title: "Wind shift pushes fire toward buildings",
                description: "A sudden change in wind direction is driving embers toward nearby residential fences. Additional fire appliances and police evacuation support are required.",
                avgDuration: 360
            },
            {
                locationType: "park",
                title: "Heavy smoke across adjacent road",
                description: "Visibility on the road bordering the park has dropped to near zero, creating a severe collision risk. Police must be dispatched to close the road.",
                avgDuration: 240
            },
            {
                locationType: "park",
                title: "Walkers cut off by smoke wall",
                description: "A small group of runners called to say they are disoriented in thick smoke on the northern trail. Fire crews need updated coordinates and an ambulance on standby.",
                avgDuration: 300
            }
        ]
    }
];