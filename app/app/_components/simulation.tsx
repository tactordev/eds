import { CADLog } from "@/types/cad";
import { Caller } from "@/types/call";
import { RecordScene } from "@/types/scenes";
import { Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";
import { useEffect, useReducer, useState } from "react"


export default function SimulationHook(
    simulation: Simulation
) {
    // data & linkage for each component

    // cad
    const [logs, setLogs] = useState<CADLog[]>(simulation.cadLogs);
    
    // calls
    const [calls, setCalls] = useState<Caller[]>(simulation.calls);

    // scenes
    const [scenes, setScenes] = useState<RecordScene[]>(simulation.scenes);

    // units
    const [units, setUnits] = useState<RecordUnit[]>(simulation.units);


    // timing logic
    const [time, increment] = useReducer((state) => { return { count: state.count + 1} }, { count: 0 });
    const [sceneTimings, setSceneTimings] = useState<{ id: Number; time: Number; }[]>(simulation.sceneTimings);

    // simulation logic
    useEffect(() => {

        // simulation tick logic
        const interval = setInterval(() => {
            // increment timer
            increment();

            // 
        }, 1000);

        return () => clearInterval(interval);
    }, [])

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