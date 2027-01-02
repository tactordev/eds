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

];