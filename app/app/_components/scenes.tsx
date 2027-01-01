import { ChevronDown, ChevronLeft, Clock, Hash, ListSortDescending, UserSearch } from "lucide-react";
import Section from "./section";
import { RecordScene } from "@/types/scenes";
import { useEffect, useRef, useState } from "react";


interface FilterProps extends React.HTMLAttributes<HTMLDivElement> {
    name: string;
    width?: string;
}

function Filter(
    {
        name,
        width,
        ...props
    }: FilterProps
) {
    return (
        <div className={`${props.className} flex flex-row w-full items-center justify-between px-2 py-1`} >
            { props.children ?? <></> }
            <div className="p-1 hover:bg-zinc-300/5 hover:cursor-pointer transition-colors duration-200 rounded-sm">
                <ChevronDown className="w-3.5 h-3.5 text-zinc-300" />
            </div>
        </div>
    )
}

function Separator() {
    return <div className="w-0 h-full border-r-1 border-zinc-300/10"></div>   
}


// id, type (priority), involved officers, time elapsed
function FilterBar() {
    return (
        <div className="grid grid-cols-123 w-full py-0.5 rounded-md sticky top-2 bg-zinc-200/1 border-1 border-zinc-200/2 shadow-sm backdrop-blur-md">
            <Filter className="col-span-20" name="id">
                <Hash className="w-3.5 h-3.5 text-zinc-300">
                    <title>Scene ID</title>
                </Hash>
            </Filter>
            <Separator />
            <Filter className="col-span-20" name="type">
                <ListSortDescending className="w-4 h-4 text-zinc-300">
                    <title>Scene Type</title>
                </ListSortDescending>
            </Filter>
            <Separator />
            <Filter className="col-span-60" name="involved officers">
                <UserSearch className="w-4 h-4 text-zinc-300">
                    <title>Involved Units</title>
                </UserSearch>
            </Filter>
            <Separator />
            <Filter className="col-span-20" name="time elapsed">
                <Clock className="w-4 h-4 text-zinc-300">
                    <title>Elapsed Time</title>
                </Clock>
            </Filter>
        </div>
    )
}

function RecordDetail(
    {
        scene,
        simTime,
    }: {
        scene: RecordScene | undefined;
        simTime?: number;
    }
) {
    if (!scene) {
        return (
            <div className="flex flex-col gap-2 rounded-md bg-zinc-200/2 p-3">
                <p className="text-sm text-zinc-300/80">
                    Scene no longer active or cleared.
                </p>
            </div>
        );
    }

    const elapsed = simTime !== undefined ? Math.max(0, simTime - scene.startTime) : null;
    const progressBarRef = useRef<HTMLDivElement | null>(null);
    const [progress, setProgress] = useState<number>(0);

    useEffect(() => {
        const interval = setInterval(() => {
            if (!progressBarRef.current) return;

            const new_percent_progress = ((scene.progress / scene.length) * 100);
            progressBarRef.current.style.width = `${Math.min(Math.round(new_percent_progress), 100)}%`;
        });

        return () => clearInterval(interval);
    }, [elapsed]);

    return (
        <div className="flex flex-col gap-3 text-zinc-300">
            <div className="flex flex-row items-center justify-between gap-2 pb-2 border-b border-zinc-300/10">
                <div className="flex flex-row items-center gap-2 min-w-0">
                    <span className=" text-sm px-2 py-0.5 rounded-md bg-zinc-200/5 font-bold">
                        #{scene.sceneId}
                    </span>
                    <p className="text-sm truncate">
                        {scene.type}
                    </p>
                </div>
            </div>
            <div className={`relative border border-zinc-300/20 rounded-full h-2`}>
                <div ref={progressBarRef} className={`absolute top-0 left-0 bg-zinc-300 w-[${progress}] h-full rounded-full`} />
            </div>
            <div className="grid grid-cols-3 gap-2">
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Elapsed</p>
                    <p className=" text-sm">
                        {elapsed !== null ? `${elapsed}s` : `start ${scene.startTime}s`}
                    </p>
                </div>
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Units</p>
                    <p className=" text-sm">{scene.units.length}</p>
                </div>
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Coords</p>
                    <p className=" text-xs truncate">
                        {scene.location[1].toFixed(4)}, {scene.location[0].toFixed(4)}
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-1.5 pb-2 border-b border-zinc-300/10">
                <p className="text-zinc-300/80 text-sm">Involved Units</p>
                <div className="flex flex-row flex-wrap gap-1.5">
                    {scene.units.length > 0 ? (
                        scene.units.map((u) => (
                            <span
                                key={`scene_detail_unit_${scene.sceneId}_${u.unitId}`}
                                className={`text-xs  px-2 py-0.5 rounded-md ${
                                    u.department === "police"
                                        ? "bg-blue-500/10"
                                        : u.department === "ambulance"
                                          ? "bg-white/10"
                                          : "bg-red-500/10"
                                }`}
                            >
                                {u.callsign}
                            </span>
                        ))
                    ) : (
                        <p className="text-xs text-zinc-400">No units attached.</p>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5 pb-2 border-b border-zinc-300/10">
                    <p className="text-zinc-300/80 text-sm">Events</p>
                    <p className="text-xs text-zinc-400">{scene.startTime}s - Scene Started</p>
                    {
                        scene.triggered_evolution_ids.map((evolution_id: number) => {
                            const evolution = scene.evolutions.find((ev) => ev.evolution_id === evolution_id);
                            if (!evolution) return <></>
                            return <p key={`${scene.sceneId}-evolution-${evolution.evolution_id}`} className="text-xs text-zinc-400">{evolution.start_time}s - {evolution.title}</p>
                        })
                    }
            </div>
        </div>
    );
}

function Record(
    {
        data,
        time,
        setScenePane
    }: {
        data: RecordScene;
        time: number;
        setScenePane: (scene_id: number) => void;
    }
) {


    return (
        <div onClick={() => { setScenePane(data.sceneId) }} className="grid grid-cols-120 w-full pb-1.5 border-b-1 border-zinc-300/10 items-center p-0 m-0 mt-1.5 hover:cursor-pointer">
            <p className="text-zinc-300/80 text-sm px-2 col-span-20 ">{ data.sceneId }</p>
            <p className="text-zinc-300/80 text-sm px-2 col-span-20 truncate">{ data.type }</p>
            <div className="flex flex-row px-2 col-span-60 gap-1 truncate overflow-x-auto custom-scrollbar-small items-center h-full">
                {
                    data.units.length > 0 ? data.units.map((u, i) => <p key={`scene_record_callsign_${data.sceneId}_${u.unitId}`} className={`text-zinc-300/80 text-xs px-2 py-0.5 rounded-md ${u.department === "police" ? "bg-blue-500/10" : u.department === "ambulance" ? "bg-white/10" : "bg-red-500/10" }`}>{u.callsign}</p>)
                    : <p className="text-zinc-300/80 text-xs px-2 col-span-60">No units attached.</p>
                }
            </div>
            <p className="text-zinc-300/80 text-sm px-2 col-span-20 truncate">{ time } seconds</p>
        </div>
    )
}

function RecordList(
    {
        data,
        time,
        setScenePane
    }: {
        data: RecordScene[];
        time: number;
        setScenePane: (scene_id: number) => void;
    }
) {
    return data.map((d, index) => <Record setScenePane={setScenePane} time={time} key={`scene_record_${index}`} data={d} />);
}

export default function Scenes(
    {
        data,
        scenePane,
        setScenePane
    }: {
        data: RecordScene[];
        scenePane: number | null;
        setScenePane: (scene_id: number | null) => void;
    }
) {
    
    const [timeElapse, setTimeElapsed] = useState<number>(0);
    
    useEffect(() => {
        const interval = setInterval(() => {
            setTimeElapsed(prev => prev + 1);
        }, 1000);   

        return () => clearInterval(interval);
    }, []);

    return (
        <Section className="gap-2 overflow-y-auto custom-scrollbar-small" title="Scenes">
            { (scenePane || scenePane === 0) ? (
                <div className="flex flex-col gap-2">
                    <div onClick={() => setScenePane(null)} className="flex flex-row group items-center gap-1 bg-zinc-200/5 hover:cursor-pointer hover:bg-zinc-200/10 transition-colors duration-200 rounded-md w-fit px-2 py-1">
                        <ChevronLeft className="w-4 h-4 text-zinc-200/80 group-hover:text-zinc-200" />
                        <p className="text-sm text-zinc-200/80 group-hover:text-zinc-200">Back</p>
                    </div>
                    <RecordDetail
                        scene={data.find((s) => s.sceneId === scenePane)}
                        simTime={timeElapse}
                    />
                </div>
            ) : (
                <div>
                    <FilterBar />
                    <RecordList setScenePane={setScenePane} time={timeElapse} data={data} />
                </div>
            ) }
        </Section>
    )
}