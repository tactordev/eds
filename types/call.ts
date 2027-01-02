import { SceneLocationTypes, SceneType } from "./scenes";


export interface Caller extends CallerStore {
    callerId: number;
    callType: SceneType;
    startTime: number;
    latestResponseId: number;
    lastResponseTime: number;
    location: number[];
    transcript: string[];
    hungUp: boolean;
}

type Response = {
    response_id: number;
    sent: string;
    receives: string;
    following_allowed_responses: number[]; // ids of allowed followup responses
}

interface CallerStore {
    title: string;
    description: string;
    type: SceneType;
    locationType: SceneLocationTypes;
    initial_responses: Response[];
    responses: Response[];
}

export const calls: CallerStore[] = [
  {
    title: "Reckless Driving & Lane Weaving",
    description:
      "Caller reports a silver saloon weaving across lanes at high speed; risk of collision or suspect escalation.",
    type: "police" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Police. Where are you seeing this vehicle and what direction is it travelling?",
        receives:
          "Northbound on the A23 dual carriageway—silver saloon, plate CV12 FRD, swerving across both lanes.",
        following_allowed_responses: [1, 4],
      },
      {
        response_id: 102,
        sent: "999 Emergency, state the service you need and your location.",
        receives:
          "Police! A silver Ford is weaving between traffic and nearly clipped my bumper.",
        following_allowed_responses: [1, 2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Police. Where are you seeing this vehicle and what direction is it travelling?",
        receives:
          "Northbound on the A23 dual carriageway—silver saloon, plate CV12 FRD, swerving across both lanes.",
        following_allowed_responses: [2, 3, 4],
      },
      {
        response_id: 2,
        sent: "Do not follow or block them. Are there any injuries or near misses right now?",
        receives:
          "No crash yet, just clipped the kerb near the junction. Two people inside, passenger looks agitated.",
        following_allowed_responses: [5, 6],
      },
      {
        response_id: 3,
        sent: "Try to pull alongside them and get their attention so they slow down.",
        receives:
          "They swerved hard at me and nearly hit the barrier—I'm dropping back now!",
        following_allowed_responses: [2, 6],
      },
      {
        response_id: 4,
        sent: "Is the driver impaired, or could it be a medical episode?",
        receives:
          "Hard to tell, they're revving loudly at the lights and ignoring horns.",
        following_allowed_responses: [5],
      },
      {
        response_id: 5,
        sent: "Units are tasked and updating CAD. Stay in a safe lay-by and keep the line open.",
        receives:
          "Okay, parked safely off the carriageway. I can hear sirens approaching.",
        following_allowed_responses: [],
      },
      {
        response_id: 6,
        sent: "Understood—break off immediately and confirm your own safety.",
        receives: "Off the road now. Leaving the area before they double back.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Domestic Disturbance with Weapon Threat",
    description:
      "Neighbour reports shouting, breaking glass, and a threat involving a bladed item inside a flat.",
    type: "police" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Police. Are you safe right now, and can you confirm the flat number?",
        receives:
          "Flat 4B across the landing. Someone's screaming and I heard a kitchen knife mentioned.",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Police. Are you safe right now, and can you confirm the flat number?",
        receives:
          "Flat 4B across the landing. Someone's screaming and I heard a kitchen knife mentioned.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Stay behind your locked door—do not intervene. Can you hear children or anyone injured?",
        receives:
          "A child is crying in the hallway. No gunshots, just heavy thuds.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Go knock on their door and tell them police are on the way.",
        receives:
          "No way, the door just slammed open and he's shouting at the stairs.",
        following_allowed_responses: [2],
      },
      {
        response_id: 4,
        sent: "Armed and response units are en route with backup. Keep your phone muted if needed.",
        receives: "Copy that, staying quiet until officers knock.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Mid-Terrace House Fire",
    description:
      "Heavy smoke from an upstairs window with unconfirmed occupancy and neighbouring terrace exposure.",
    type: "fire" as SceneType,
    locationType: "suburban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Fire. Is everyone out of the building, and what is burning?",
        receives:
          "Thick black smoke from next door's first floor. The father came out coughing, not sure about the kids.",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Fire. Is everyone out of the building, and what is burning?",
        receives:
          "Thick black smoke from next door's first floor. The father came out coughing, not sure about the kids.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Do not re-enter. Check with the father if anyone is still upstairs or by the rear garden.",
        receives:
          "He says two children were in the back bedroom—windows are glowing orange now.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Are there visible flames, gas cylinders, or downed power lines on the street?",
        receives:
          "Flames breaking the glass now. No power lines down, cars are parked tight on the drive.",
        following_allowed_responses: [2, 4],
      },
      {
        response_id: 4,
        sent: "Pumps and ambulance are responding. Move everyone across the road away from the roof.",
        receives: "Everyone's across the road now. Engines are turning onto the estate.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Commercial Kitchen Grease & Extraction Fire",
    description:
      "Takeaway staff report flaring deep-fat fryers and smoke spreading into ducting.",
    type: "fire" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Fire. Has the extractor fan and gas supply been shut off?",
        receives:
          "Staff tried throwing water on the fryer and it flashed up to the ceiling!",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Fire. Has the extractor fan and gas supply been shut off?",
        receives:
          "Staff tried throwing water on the fryer and it flashed up to the ceiling!",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Never use water on oil fires. Evacuate customers and staff immediately and shut the door.",
        receives:
          "We're all outside on the pavement. Smoke is setting off the flats above.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Use a wet cloth to smother the pan while keeping the shop open.",
        receives:
          "The heat pushed us back—we're coughing and backing out now.",
        following_allowed_responses: [2],
      },
      {
        response_id: 4,
        sent: "Fire crews are en route; warn upstairs residents to stay put or use the rear stair if safe.",
        receives: "Telling the shop manager now so they can pass it to the flats.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Suspected Cardiac Arrest",
    description:
      "Bystander reports an unresponsive adult on a pavement; requires immediate CPR and AED guidance.",
    type: "ambulance" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Ambulance. Is the patient awake and breathing normally?",
        receives:
          "No, completely unresponsive on the pavement—just gasping every few seconds.",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Ambulance. Is the patient awake and breathing normally?",
        receives:
          "No, completely unresponsive on the pavement—just gasping every few seconds.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "I'm sending a crew now. Kneel beside them and push hard and fast in the centre of the chest.",
        receives:
          "Doing compressions now. Someone else ran to grab the shop's defibrillator.",
        following_allowed_responses: [4, 5],
      },
      {
        response_id: 3,
        sent: "Give them a sip of water and wait for paramedics to arrive.",
        receives: "They can't swallow—it's just running out of their mouth.",
        following_allowed_responses: [2],
      },
      {
        response_id: 4,
        sent: "Keep compressions going at roughly two per second without stopping until crews take over.",
        receives: "Arms are exhausted, switching with a passer-by on the next cycle.",
        following_allowed_responses: [],
      },
      {
        response_id: 5,
        sent: "Turn the defibrillator on, attach the pads to the bare chest, and follow its voice prompts.",
        receives: "Pads are on; it says do not touch while analysing.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Severe Allergic Reaction (Anaphylaxis)",
    description:
      "Diners report swelling lips, wheezing, and dizziness after meal exposure; adrenaline auto-injector status unknown.",
    type: "ambulance" as SceneType,
    locationType: "suburban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Ambulance. Are they having trouble breathing, speaking, or swallowing?",
        receives:
          "Yes, throat feels tight and hives are spreading fast. They have an EpiPen in their bag.",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Ambulance. Are they having trouble breathing, speaking, or swallowing?",
        receives:
          "Yes, throat feels tight and hives are spreading fast. They have an EpiPen in their bag.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Help them sit upright if breathing is hard, and administer the auto-injector into the outer thigh.",
        receives:
          "Injection given and held for ten seconds. Still wheezing a bit—ambulance coming?",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Have them lie flat and wait to see if the swelling goes down on its own.",
        receives: "They're panicking and struggling to get a full breath.",
        following_allowed_responses: [2],
      },
      {
        response_id: 4,
        sent: "Crew is en route. Keep the used injector to hand to paramedics and note the exact time.",
        receives: "Got it, keeping it safe and monitoring them.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Multi-Vehicle Collision with Fuel Leak",
    description:
      "Three-vehicle pile-up blocking a rural crossroads; injured driver trapped and fuel pooling on tarmac.",
    type: "mix" as SceneType,
    locationType: "rural" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Emergency. Is anyone trapped or injured, and can you see smoke or leaking fluid?",
        receives:
          "Three cars piled across the crossroads. Strong petrol smell and a van driver's trapped with chest pain.",
        following_allowed_responses: [2, 3],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency. Is anyone trapped or injured, and can you see smoke or leaking fluid?",
        receives:
          "Three cars piled across the crossroads. Strong petrol smell and a van driver's trapped with chest pain.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "No smoking or naked flames. Move walking people uphill away from the spill and keep vehicles clear.",
        receives:
          "Two people moved to the bank. Traffic is still queuing from the quarry bend.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Try to pull the trapped driver out of the van before help arrives.",
        receives: "Their legs are pinned under the dash—we can't move them safely.",
        following_allowed_responses: [2],
      },
      {
        response_id: 4,
        sent: "Police, fire, and ambulance are all dispatched. Do not switch off hazard lights if unsafe.",
        receives: "Understood, holding everyone back behind the hedge.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Barn Collapse with Entrapment",
    description:
      "Agricultural outbuilding collapse in a rural area; one worker pinned beneath timber and debris.",
    type: "mix" as SceneType,
    locationType: "rural" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 Emergency. Confirm the access lane and whether the structure is still shifting.",
        receives:
          "Off Mill Lane past the cattle grid. Roof beams are creaking and one worker is pinned.",
        following_allowed_responses: [2],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency. Confirm the access lane and whether the structure is still shifting.",
        receives:
          "Off Mill Lane past the cattle grid. Roof beams are creaking and one worker is pinned.",
        following_allowed_responses: [2],
      },
      {
        response_id: 2,
        sent: "Keep everyone outside the collapse zone. Talk to the worker to confirm they're conscious.",
        receives:
          "They're answering me—arm is trapped. Rescue and ambulance units are logging it.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Silent / Automated Alarm Trigger",
    description:
      "Automated premises alert with no voice line; requires CAD verification and cautious unit allocation.",
    type: "police" as SceneType,
    locationType: "suburban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "Automated dispatch check: polling open audio channel and verifying keyholder status.",
        receives: "NO_AUDIO_LINE_OPEN",
        following_allowed_responses: [],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "Automated dispatch check: polling open audio channel and verifying keyholder status.",
        receives: "NO_AUDIO_LINE_OPEN",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Pocket Dial / Silent 999 (Make-Noise Test)",
    description:
      "Silent mobile call; requires standard make-noise prompt to distinguish genuine distress from accidental dialling.",
    type: "police" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    initial_responses: [
      {
        response_id: 101,
        sent: "999 silent call. Tap your keypad twice or cough if you need emergency help.",
        receives: "NO_AUDIO_LINE_OPEN",
        following_allowed_responses: [2],
      },
    ],
    responses: [
      {
        response_id: 1,
        sent: "999 silent call. Tap your keypad twice or cough if you need emergency help.",
        receives: "NO_AUDIO_LINE_OPEN",
        following_allowed_responses: [2],
      },
      {
        response_id: 2,
        sent: "Logging silent call for welfare check and location triangulation.",
        receives: "CALL_DISCONNECTED",
        following_allowed_responses: [],
      },
    ],
  },
];