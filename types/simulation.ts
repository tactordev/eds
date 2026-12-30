import { SceneLog } from "@/app/app/_components/simulation";
import { CADLog } from "./cad"
import { Caller } from "./call";
import { Map } from "./map";
import { RecordScene } from "./scenes";
import { RecordUnit } from "./units";


// dev config info
type SimulationConfig = {
    speedup: number;
}


// generated at start of simulation
export type Simulation = {
    simId: number,
    userId: number,
    map: Map,
    units: RecordUnit[],
    scenes: RecordScene[],
    calls: Caller[],
    cadLogs: CADLog[],
    secondsElapsed: number,
    sceneTimings: { time: number, id: number }[],
    config: SimulationConfig
};

// types for FinishedSimulation
export interface FinishedScene extends RecordScene {
    evolutions: SceneEvolution[];
};

export type SceneEvolution = {
    evolution_id: number;
    startTime: number;
    length: number;
};

export interface FinishedCall extends Caller {

}


// for information related to what the user did/what happened (end of simulation)
export type FinishedSimulation = {
    simId: number;
    userId: number;
    mapName: string;
    calls: FinishedCall[],
    scenes: FinishedScene[],
    logs: SceneLog[],
    length: number;
    config: SimulationConfig
}