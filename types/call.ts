import { SceneLocationTypes, SceneType } from "./scenes";


export interface CallMessage {
    agent: "caller" | "operator";
    value: string;
}

export interface Caller {
    callerId: number;
    callType: SceneType;
    location: number[];
    transcript: CallMessage[];
    responses: string[];
    hungUp: boolean;
}

interface CallerStore {
    title: string;
    description: string;
    type: SceneType;
    locationType: SceneLocationTypes;
    responses: string[];
}

export const calls: CallerStore[] = [

];