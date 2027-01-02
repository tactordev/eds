import { SceneLocationTypes, SceneType } from "./scenes";


export interface CallMessage {
    agent: "caller" | "operator";
    value: string;
}

export interface Caller extends CallerStore {
    callerId: number;
    callType: SceneType;
    location: number[];
    transcript: CallMessage[];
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
    responses: Response[];
}

export const calls: CallerStore[] = [
  {
    title: "Reckless Driving & Lane Weaving",
    description:
      "Caller reports a silver saloon weaving across lanes at high speed; potential risk of escalation if stopped.",
    type: "police" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency, what service do you need? Can you confirm your exact location?",
        receives:
          "Police please! They just flew past me heading northbound on the main dual carriageway.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Stay in a safe place and do not pursue them. Are there any injuries or collisions?",
        receives:
          "No crash yet, just near misses. Wait—they've clipped the kerb and slowed down.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Units are being tasked. Can you read out the plate or vehicle description?",
        receives: "Silver Ford, plate CV12 FRD. Looks like two occupants inside.",
        following_allowed_responses: [4],
      },
      {
        response_id: 4,
        sent: "Thank you, keep the line open if anything changes while officers close in.",
        receives: "Okay, I can see blue lights in the distance now. Thanks.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Mid-Terrace House Fire",
    description:
      "Smoke visible from an upstairs window with a neighbour unsure whether everyone has exited.",
    type: "fire" as SceneType,
    locationType: "suburban" as SceneLocationTypes,
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency, what service do you need? Is the building clear?",
        receives:
          "Fire brigade! Thick black smoke coming from next door's first floor.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Do not re-enter the property. Do you know if anyone is trapped inside?",
        receives:
          "I saw the dad come out, not sure if the kids are still upstairs.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Are there any visible flames, gas cylinders, or downed power lines nearby?",
        receives:
          "Orange glow in the window now. No power lines down that I can see.",
        following_allowed_responses: [4],
      },
      {
        response_id: 4,
        sent: "Fire and ambulance are en route. Keep everyone back from the frontage.",
        receives: "Copy that, moving everyone across the road now.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Suspected Cardiac Arrest",
    description:
      "Bystander reports an unresponsive adult on a residential pavement; caller has no prior medical training.",
    type: "ambulance" as SceneType,
    locationType: "urban" as SceneLocationTypes,
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency, what service do you need? Are they breathing normally?",
        receives:
          "Ambulance! He's on the ground and not waking up—just gasping.",
        following_allowed_responses: [2],
      },
      {
        response_id: 2,
        sent: "I'm sending a crew now. Can you check for a defibrillator nearby and start chest compressions?",
        receives:
          "Someone ran into the shop for a defib. I've started pushing hard and fast in the centre of the chest.",
        following_allowed_responses: [3, 4],
      },
      {
        response_id: 3,
        sent: "Keep going at two compressions per second; do not stop until paramedics take over.",
        receives: "Still going, arms are burning but I won't stop.",
        following_allowed_responses: [],
      },
      {
        response_id: 4,
        sent: "If the AED arrives, power it on and follow the voice prompts while keeping compressions going.",
        receives: "AED is open and pads are going on now.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Multi-Vehicle Collision with Fuel Leak",
    description:
      "Three-car pile-up blocking a rural junction; one driver injured and strong petrol fumes reported.",
    type: "mix" as SceneType,
    locationType: "rural" as SceneLocationTypes,
    responses: [
      {
        response_id: 1,
        sent: "999 Emergency, what service do you need? Is anyone trapped?",
        receives:
          "All three—there's a bad crash at the crossroads and fuel is pouring out.",
        following_allowed_responses: [2, 3],
      },
      {
        response_id: 2,
        sent: "Turn off engines if safe, ban smoking/ignitions, and move walking wounded uphill.",
        receives:
          "Got two people out to the verge. The van driver is still inside complaining of chest pain.",
        following_allowed_responses: [4],
      },
      {
        response_id: 3,
        sent: "Confirm the exact junction landmarks and whether traffic is still moving through.",
        receives:
          "Just past the quarry bend. Cars are queuing both ways and blocking the shoulder.",
        following_allowed_responses: [4],
      },
      {
        response_id: 4,
        sent: "Police, fire, and ambulance are dispatched. Hold the line if the leak worsens.",
        receives: "Understood, keeping people clear.",
        following_allowed_responses: [],
      },
    ],
  },
  {
    title: "Silent / Automated Alarm Trigger",
    description:
      "System-generated alert with no live caller; requires CAD log verification and cautious unit allocation.",
    type: "police" as SceneType,
    locationType: "suburban" as SceneLocationTypes,
    responses: [
      {
        response_id: 1,
        sent: "Automated dispatch check: no voice audio detected. Awaiting unit confirmation on scene.",
        receives: "NO_AUDIO_LINE_OPEN",
        following_allowed_responses: [],
      },
    ],
  },
];