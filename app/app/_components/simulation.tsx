import { save_simulation } from "@/lib/simulation";
import { CADLog, Form } from "@/types/cad";
import { Caller } from "@/types/call";
import { RecordScene } from "@/types/scenes";
import { FinishedSimulation, Simulation } from "@/types/simulation";
import { RecordUnit } from "@/types/units";
import { MultiDirectedGraph } from "graphology";
import { redirect } from "next/navigation";
import { fromPascal } from "postgres";
import { useEffect, useMemo, useReducer, useRef, useState } from "react"

// type used for storing different unit routes
export type Routes = {
    involved_unit: number;
    start: string;
    cur_node: string;
    node_duration: number;
    time_started_moving: number; // for tracking when to next move it
    end: string;
    nodes: string[];
    destination_type: "node" | "scene";
    destination_scene_id?: number;
}

// type to use for storing ended scenes
export type SceneLog = {
    scene_id: number;
    cad_logs: CADLog[];
    end_time: number;
    end_reason: "resolved" | "timeout";
}


// type for storing ended calls
export type CallLog = {
    call_id: number;
    message_pairs: [string, string][];
    end_time: number;
    end_reason: "resolved" | "timeout";
}

export default function SimulationHook(
    simulation: Simulation
) {
    // data & linkage for each component
    const graph = useMemo(() => MultiDirectedGraph.from(simulation.map.graph), [simulation.map.graph]);

    const [sceneLogs, setSceneLogs] = useState<SceneLog[]>([]);
    // cad
    const [logs, setLogs] = useState<CADLog[]>(simulation.cadLogs);
    const addForm = (log_id: number, form_type: "vehicle" | "suspect" | "victim") => {
        setLogs((prev) => prev.map((log) => {
            const form_id = parseFloat(`${timeRef.current}.${
                form_type === "vehicle" ? "1" :
                form_type === "suspect" ? "2" :
                "3"
            }`);
            return log.logId === log_id ? {
                ...log,
                forms: [
                    ...log.forms,
                    {
                        formId: form_id,
                        logId: log_id,
                        formType: `${form_type[0].toUpperCase()}${form_type.slice(1)}`,
                        fields: form_type === "vehicle" ? { licensePlate: "", model: "", colour: "" }
                        : { fullName: "", dateOfBirth: "", sex: "" }
                    } as Form
                ]
            } : { ...log };
        }));

        return;
    }
    
    // calls
    const [calls, setCalls] = useState<Caller[]>([]);
    const [callLogs, setCallLogs] = useState<CallLog[]>([]);
    const respondToCall = (call_id: number, response_id: number) => {
        setCalls(prev =>
            prev.map((call) => {
                let response = call.responses.find((response) => response.response_id === response_id);
                if (!response) {
                    response = call.initial_responses.find((initial_response) => initial_response.response_id === response_id);
                };

                console.log(response);
                if (!response) return call;

                return call.callerId === call_id ? {
                    ...call,
                    latestResponseId: response_id,
                    lastResponseTime: timeRef.current,
                    transcript: [...call.transcript, response.sent]
                } : call;
            })
        )
    }

    // scenes
    const [scenes, setScenes] = useState<RecordScene[]>([]);
    const removeUnitFromScene = (unit_id: number) => {
        setScenes((prev: RecordScene[])=> 
            prev.map((scene: RecordScene) => {
                return {
                    ...scene,
                    units: [
                        ...scene.units.filter(
                            (unit: RecordUnit) => unit.unitId !== unit_id 
                        )
                    ]
                }   
            })
        );
    };

    // units
    const [units, setUnits] = useState<RecordUnit[]>(simulation.units);
    const [routes, setRoutes] = useState<Routes[]>([]);
    const addRoute = (route: Routes) => {
        setRoutes(prev => {
            const involved = route.involved_unit;
            let already: boolean = false;
            let index: number = 0;
            
            for (const prev_route of prev) {
                if (prev_route.involved_unit === involved) {
                    already = true;
                    break;
                }

                index++;
            }

            if (!already) return [...prev, route];

            return [...prev.slice(0, index), ...prev.slice(index + 1), route];
        });
    };


    // timing logic
    const [time, increment] = useReducer((state, action: number) => { return state + action; }, 0);
    const [sceneTimings, setSceneTimings] = useState<{ id: number; time: number; }[]>(simulation.sceneTimings);
    const completedScenes = useRef<Set<number>>(new Set());
    const completedCalls = useRef<Set<number>>(new Set());


    // refs for the tick timing
    const sceneRef = useRef<RecordScene[]>([]);
    const callsRef = useRef<Caller[]>([]);
    const unitsRef = useRef<RecordUnit[]>([]);
    const logsRef = useRef<CADLog[]>([]);
    const sceneLogsRef = useRef<SceneLog[]>([]);
    const callLogsRef = useRef<CallLog[]>([]);
    const timeRef = useRef<number>(0);

    useEffect(() => { sceneRef.current = scenes }, [scenes]);
    useEffect(() => { callsRef.current = calls }, [calls]);
    useEffect(() => { unitsRef.current = units }, [units]);
    useEffect(() => { sceneLogsRef.current = sceneLogs }, [sceneLogs]);
    useEffect(() => { callLogsRef.current = callLogs }, [callLogs]);
    useEffect(() => { logsRef.current = logs }, [logs]);
    useEffect(() => { timeRef.current = time }, [time]);

    // multiple useEffect hooks for each part of the simulation

    // scene updating
    useEffect(() => {
        const checkEndOfSim = () => {
            if (
                sceneLogsRef.current.length === simulation.sceneTimings.length &&
                callLogsRef.current.length === simulation.calls.length &&
                sceneRef.current.length === 0 &&
                callsRef.current.length === 0
            ) {
                // all scenes & calls actioned => save to db, redirect page
                const finsim = {
                    simId: simulation.simId,
                    userId: simulation.userId,
                    mapName: simulation.map.name,
                    calls: [],
                    scenes: simulation.scenes,
                    logs: sceneLogsRef.current,
                    length: timeRef.current,
                    config: { ...simulation.config }
                } as FinishedSimulation;
                const raw_finsim = JSON.stringify(finsim);
                save_simulation( raw_finsim );
                redirect("/review");
            }

            return;
        }


        const updateScenes = () => {
            // add new scenes
            for (const timing of sceneTimings) {
                if (timeRef.current >= timing.time && !completedScenes.current.has(timing.id)) {
                    const val = simulation.scenes.find((scene) => scene.sceneId === timing.id);
                    if (val) {
                        setScenes(prev => [...prev, val]);
                    }
                    completedScenes.current.add(timing.id);
                }
            }

            // update/evolve current scenes
            setScenes(prev =>
                prev.map((scene) => {
                    // check for scene timeout
                    let time = new Date().getTime();
                    if (
                        scene.units.length === 0
                        && (timeRef.current - scene.startTime) >= scene.length
                    ) {
                        setSceneLogs(prev => [
                            ...prev,
                            {
                                scene_id: scene.sceneId,
                                cad_logs: logsRef.current.filter((l) => l.sceneId === scene.sceneId),
                                end_time: time,
                                end_reason: "timeout"
                            } as SceneLog
                        ]);
                        return null
                    }
                    
                    // check for scene evoutions
                    const new_evolutions = [];
                    let new_length = scene.length;
                    for (const evolution of scene.evolutions) {
                        if (
                            evolution.start_time <= timeRef.current &&
                            !scene.triggered_evolution_ids.includes(evolution.evolution_id)
                        ) {
                            new_evolutions.push(evolution.evolution_id);
                            new_length += evolution.avgDuration;
                        }
                    }
                    
                    // get type and number of units attached
                    let police = 0;
                    let ambulance = 0;
                    let fire = 0;

                    for (const unit of scene.units) {
                        switch (unit.department) {
                            case "police":
                                police++;
                                break;
                            
                            case "fire":
                                fire++;
                                break;

                            case "ambulance":
                                ambulance++;
                                break;

                            default: continue;
                        }
                    }

                    // has primary_unit: progress + 1%/s
                    //  - has extra primary: progress +0.4%/s per primary
                    //  - has secondary: progress +0.4%/s per secondary
                    //  - has tertiary: progress +0.2%/s per tertiary

                    // missing primary
                    //  - has secondary: progress +0.2%/s per secondary
                    //  - has tertiary: progress +0.1%/s per tertiary
                    let total_primaries: number = 0;
                    let secondaries: number = 0;
                    let tertiaries: number = 0;


                    // total the values
                    if (scene.primary_response.includes("police")) total_primaries = total_primaries + police;
                    if (scene.primary_response.includes("ambulance")) total_primaries = total_primaries + ambulance;
                    if (scene.primary_response.includes("fire")) total_primaries = total_primaries + fire;

                    if (scene.secondary_response.includes("police")) secondaries = secondaries + police;
                    if (scene.secondary_response.includes("ambulance")) secondaries = secondaries + ambulance;
                    if (scene.secondary_response.includes("fire")) secondaries = secondaries + fire;

                    if (scene.tertiary_response.includes("police")) tertiaries = tertiaries + police;
                    if (scene.tertiary_response.includes("ambulance")) tertiaries = tertiaries + ambulance;
                    if (scene.tertiary_response.includes("fire")) tertiaries = tertiaries + fire;

                    // calculate based on previously defined rules
                    const progress_increment = 
                        total_primaries > 0 ? (
                            1 + 0.4 * (total_primaries - 1) + 0.4 * secondaries + 0.2 * tertiaries
                        ) : (
                            0.2 * secondaries + 0.1 * tertiaries
                        );
                    const new_progress = scene.progress + simulation.config.speedup * (progress_increment / 100) * scene.length;

                    if (new_progress >= scene.length) {
                        // add it to a log of what happened
                        // update its units information
                        setSceneLogs(
                            prev =>
                                [
                                    ...prev,
                                    {
                                        scene_id: scene.sceneId,
                                        cad_logs: logs.filter((l) => l.sceneId === scene.sceneId),
                                        end_time: time,
                                        end_reason: "resolved"
                                    } as SceneLog
                                ] 
                        );
                        
                        setUnits(
                            prev =>
                                prev.map(unit =>
                                    {
                                        return {
                                            ...unit,
                                            status: scene.units.find((u) => unit.unitId === u.unitId) ? "HOLDING" : unit.status
                                        }
                                    }
                                )
                        );
                        // remove it from map/scene arr
                        return null
                    }

                    return {
                        ...scene,
                        length: new_length,
                        triggered_evolution_ids: [...scene.triggered_evolution_ids, ...new_evolutions],
                        progress: new_progress
                    }
                }).filter((s) => s !== null)
            );
        };

        const updateCalls = () => {
            // add new calls
            for (const call of simulation.calls) {
                if (
                    call.startTime <= timeRef.current &&
                    !completedCalls.current.has(call.callerId)
                ) {
                    setCalls(prev => [...prev, call]);
                    completedCalls.current.add(call.callerId);
                }
            }
            // update calls
            setCalls(prev =>
                prev.map((call) => {
                    const new_transcript = [...call.transcript];
                    if (
                        timeRef.current - call.lastResponseTime >= 1 &&
                        call.transcript.length % 2 !== 0
                    ) {
                        const response = call.responses.find((response) => response.response_id === call.latestResponseId);
                        if (response) {
                            new_transcript.push(response.receives);
                        } else {
                            const initial_response = call.initial_responses.find((resp) => resp.response_id === call.latestResponseId);
                            if (initial_response) new_transcript.push(initial_response.receives);
                        }
                    }

                    return {
                        ...call,
                        lastResponseTime: 0,
                        transcript: new_transcript
                    };
                })
            );
        }

        const interval = setInterval(() => {
            timeRef.current += simulation.config.speedup;
            increment(simulation.config.speedup);
            checkEndOfSim();
            updateScenes();
            updateCalls();
        }, 1000);

        return () => clearInterval(interval);
    }, [simulation, sceneTimings]);

    useEffect(() => {
        const interval = setInterval(() => {
            if (routes.length > 0) {
                const time = new Date().getTime();
                let new_routes: Routes[] = [];
                for (const route of routes) {
                    if (route.nodes.length - route.nodes.indexOf(route.cur_node) <= 1) {
                        setRoutes(prev => prev.filter((val) => val.involved_unit !== route.involved_unit));
                        setUnits(prev => prev.map(
                            val => val.unitId === route.involved_unit ? {
                                ...val,
                                status: 
                                    route.destination_type === "node" ? "HOLDING" : "ON_SCENE"
                            } : val
                        ));
                        continue;
                    };


                    if (time < (route.time_started_moving + (route.node_duration / 10) / simulation.config.speedup)) {
                        new_routes.push(route);
                        continue;
                    }

                    const cur_index = route.nodes.findIndex((val) => val === route.cur_node);
                    if (cur_index === -1 || cur_index >= route.nodes.length - 1) {
                        // value doesn't exist
                        // or end of route
                        setRoutes(prev => [...prev]);
                        continue;
                    }

                    const next_node = route.nodes[route.nodes.findIndex((val) => val === route.cur_node) + 1];
                    const next_node_obj = graph.getNodeAttributes(next_node);
                    
                    // logic for penultimate node
                    if (cur_index >= route.nodes.length - 2) {
                        const new_route = {
                            involved_unit: route.involved_unit,
                            start: route.start,
                            cur_node: route.nodes[route.nodes.findIndex((val) => val === route.cur_node) + 1],
                            node_duration: 0,
                            end: route.end,
                            time_started_moving: time,
                            nodes: route.nodes,
                            destination_type: route.destination_type,
                            destination_scene_id: route.destination_scene_id
                        } as Routes;
                        new_routes.push(new_route);

                        let new_coords: number[] = [next_node_obj.y, next_node_obj.x];
                        if (route.destination_type === "scene") {
                            // fetch scene coordinates and put unit on scene
                            const relevant_scene = scenes.find((val) => val.sceneId === route.destination_scene_id);
                            if (relevant_scene) {
                                new_coords = [relevant_scene.location[1], relevant_scene.location[0]];
                                const relevant_unit = units.find((u) => u.unitId === route.involved_unit);

                                // update scene information
                                setScenes(prev =>
                                    prev.map(scene =>
                                        scene.sceneId === relevant_scene.sceneId ? 
                                        {
                                            ...scene,
                                            units: [...scene.units, relevant_unit!]
                                        } : scene
                                    )
                                )
                            }

                            
                        }
                        setUnits(
                            prev => prev.map(unit =>
                                unit.unitId === route.involved_unit ?
                                    {
                                        ...unit,
                                        location_coords: new_coords
                                    }

                                : unit
                            )
                        );
                        continue;
                    }
                    
                    // logic for other routes
                    const next_next_node = route.nodes[route.nodes.findIndex((val) => val === route.cur_node) + 2];
                    if (!next_node || !next_next_node) continue;

                    // get next node duration
                    const outgoing = graph.outEdges(next_node, next_next_node);
                    if (!outgoing) continue
                    const shortest = outgoing.reduce((prev, cur) => {
                        const previous = graph.getEdgeAttributes(prev).length;
                        const current_it = graph.getEdgeAttributes(cur).length;

                        return previous < current_it ? prev : cur;
                    });
                    
                    // update unit location on map
                    setUnits(
                        prev => 
                            prev.map(unit => 
                                unit.unitId === route.involved_unit
                                ? {
                                    ...unit,
                                    location_coords: [
                                        next_node_obj.y,
                                        next_node_obj.x
                                    ],
                                    status: "EN_ROUTE"
                                }
                                : unit
                            )
                    );


                    const new_route = {
                        involved_unit: route.involved_unit,
                        start: route.start,
                        cur_node: route.nodes[route.nodes.findIndex((val) => val === route.cur_node) + 1],
                        node_duration: graph.getEdgeAttributes(shortest).length,
                        end: route.end,
                        time_started_moving: time,
                        nodes: route.nodes,
                        destination_type: route.destination_type,
                        destination_scene_id: route.destination_scene_id
                    } as Routes;
                    new_routes.push(new_route);
                        
                }   
                
                setRoutes(new_routes);
            }

        }, 100);

        return () => clearInterval(interval);
    }, [routes, scenes, units, simulation.map.graph]);

    // categorised return
    return {
        data: {
            time,
            scenes: scenes,
            calls: calls,
            units: units,
            logs: logs,
            routes: routes,
        },
        link: {
            addRoute,
            removeUnitFromScene,
            addForm,
            respondToCall: respondToCall
        }
    };
}