import { CADLog } from "@/types/cad";
import { Caller } from "@/types/call";
import { RecordScene } from "@/types/scenes";
import { Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";
import { timingSafeEqual } from "crypto";
import { useEffect, useReducer, useRef, useState } from "react"

type Routes = {
    start: string;
    end: string;
    nodes: string[];
}

export default function SimulationHook(
    simulation: Simulation
) {
    // data & linkage for each component

    // cad
    const [logs, setLogs] = useState<CADLog[]>(simulation.cadLogs);
    
    // calls
    const [calls, setCalls] = useState<Caller[]>(simulation.calls);

    // scenes
    const [scenes, setScenes] = useState<RecordScene[]>(simulation.scenes.filter((scene) => scene.startTime === 0));

    // units
    const [units, setUnits] = useState<RecordUnit[]>(simulation.units);
    const [routes, setRoutes] = useState<Routes[]>([]);


    // timing logic
    const [time, increment] = useReducer((state) => { return state + 1; }, 0);
    const [sceneTimings, setSceneTimings] = useState<{ id: number; time: number; }[]>(simulation.sceneTimings);
    const completedScenes = useRef<Set<number>>(new Set());

    // simulation logic
    useEffect(() => {
        const updateScenes = (time: number) => {
            // add new scenes
            for (const timing of sceneTimings) {
                if (time > timing.time && !completedScenes.current?.has(timing.id)) {
                    const val = simulation.scenes.find((scene) => scene.sceneId = timing.id);
                    val ? setScenes([...scenes, val]) : null;
                }
            }
        }

        // local time because a state won't update within an increment/useEffect
        let localTime = 0;

        // simulation tick logic
        const interval = setInterval(() => {
            localTime++;
            // increment timer
            increment();

            updateScenes(localTime);
            // updateCalls();
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // categorised return
    return {
        data: {
            time,
            scenes: scenes,
            calls: calls,
            units: units,
            logs: logs,
        },
        link: {

        }
    };
}