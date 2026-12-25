import { ChevronDown, ChevronLeft, Clock, Hash, IdCard, Info, ShieldUser, Users, UserSearch } from "lucide-react";
import Section from "./section";
import { RecordUnit } from "@/types/units";
import { title } from "@/lib/formatters";


interface FilterProps extends React.HTMLAttributes<HTMLDivElement> {
    name: string;
}

const unitKeyToDisplayable = {
    'unitId': "Identifier",
    'callsign': "Callsign",
    'department': "Department",
    'occupants': "Occupants",
    'status': "Status",
    'location_coords': "Longitude/Latitude",
    'location_name': "Location"
}

function Filter(
    {
        name,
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


// callsigns, department, occupants
function FilterBar() {
    return (
        <div className="grid grid-cols-123 w-full py-0.5 rounded-md sticky top-2 bg-zinc-200/1 border-1 border-zinc-200/2 shadow-sm backdrop-blur-md">
            <Filter className="col-span-20" name="id">
                <IdCard className="w-3.5 h-3.5 text-zinc-300">
                    <title>Callsign</title>
                </IdCard>
            </Filter>
            <Separator />
            <Filter className="col-span-30" name="type">
                <ShieldUser className="w-4 h-4 text-zinc-300">
                    <title>Department</title>
                </ShieldUser>
            </Filter>
            <Separator />
            <Filter className="col-span-20" name="involved officers">
                <Users className="w-4 h-4 text-zinc-300">
                    <title>Occupants</title>
                </Users>
            </Filter>
            <Separator />
            <Filter className="col-span-50" name="time elapsed">
                <Info className="w-4 h-4 text-zinc-300">
                    <title>Status</title>
                </Info>
            </Filter>
        </div>
    )
}

function RecordDetail(
    {
        unit,
    }: {
        unit: RecordUnit | undefined;
    }
) {
    if (!unit) {
        return (
            <div className="flex flex-col gap-2 rounded-md border border-zinc-200/10 bg-zinc-200/2 p-3">
                <p className="text-sm text-zinc-300/80">
                    Unit not found.
                </p>
            </div>
        );
    }

    const deptBadge =
        unit.department === "police"
            ? "bg-blue-500/10"
            : unit.department === "ambulance"
              ? "bg-white/10"
              : "bg-red-500/10";

    return (
        <div className="flex flex-col gap-3 text-zinc-300">
            <div className="flex flex-row items-center justify-between gap-2 pb-2 border-b border-zinc-300/10">
                <div className="flex flex-row items-center gap-2 min-w-0">
                    <span className="text-sm px-2 py-0.5 rounded-md bg-zinc-200/5 font-bold">
                        {unit.callsign}
                    </span>
                    <p className={`text-xs px-2 py-0.5 rounded-md ${deptBadge}`}>
                        {title(unit.department)}
                    </p>
                </div>
                <span className="text-xs text-zinc-400">
                    #{unit.unitId}
                </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Status</p>
                    <p className="text-sm truncate">{unit.status}</p>
                </div>
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Occupants</p>
                    <p className="text-sm">{unit.occupants}</p>
                </div>
                <div className="rounded-md bg-zinc-200/2 px-2.5 py-1.5">
                    <p className="text-[11px] text-zinc-400">Coords</p>
                    <p className="text-xs truncate">
                        {unit.location_coords[0].toFixed(4)}, {unit.location_coords[1].toFixed(4)}
                    </p>
                </div>
            </div>

            {unit.location_name && (
                <div className="flex flex-col gap-1 pb-2 border-b border-zinc-300/10">
                    <p className="text-xs text-zinc-400">Location</p>
                    <p className="text-sm text-zinc-300/90">{unit.location_name}</p>
                </div>
            )}
        </div>
    );
}

function Record(
    {
        data
    }: {
        data: RecordUnit
    }
) {
    return (
        <div className="grid grid-cols-120 w-full pb-1.5 border-b-1 border-zinc-300/10 items-center p-0 m-0 mt-2">
            <p className="text-zinc-300 px-2 col-span-20 font-mono tabular-nums">{ data.callsign }</p>
            <p className={`text-zinc-300 px-2 col-span-30 font-mono tabular-nums text-sm px-2 py-0.5 rounded-sm w-fit ${data.department === "police" ? "bg-blue-500/10" : data.department === "ambulance" ? "bg-white/10" : "bg-red-500/10" }`}>{ title(data.department) }</p>
            <p className="text-zinc-300 px-2 col-span-20 font-mono tabular-nums">{ data.occupants }</p>
            <p className="text-zinc-300/80 px-2 col-span-50 font-mono tabular-nums text-sm truncate">{ data.status }</p>
        </div>
    )
}

function RecordList(
    {
        data
    }: {
        data: RecordUnit[]
    }
) {
    return data.map((d, index) => <Record key={`unit_record_${index}`} data={d} />);
}

export default function Units(
    {
        unitPane,
        setUnitPane,
        data
    }: {
        unitPane: number | null;
        setUnitPane: (unit_id: number | null) => void;
        data: RecordUnit[]
    }
) {
    return (
        <Section className="gap-2 overflow-y-auto custom-scrollbar-small" title="Units">
            { unitPane ? (
                <div className="flex flex-col gap-2">
                    <div onClick={() => setUnitPane(null)} className="flex flex-row group items-center gap-1 bg-zinc-200/5 hover:cursor-pointer hover:bg-zinc-200/10 transition-colors duration-200 rounded-md w-fit px-2 py-1">
                        <ChevronLeft className="w-4 h-4 text-zinc-200/80 group-hover:text-zinc-200" />
                        <p className="text-sm text-zinc-200/80 group-hover:text-zinc-200">Back</p>
                    </div>
                    {/* { data.filter((unit) => unit.unitId === unitPane).map((unit) => 
                        <div key={`unit-info-pane-${unit.unitId}`} className="mt-2 bg-zinc-500/5 rounded-md px-4 py-2">
                            { Object.entries(unit).map((value, index) => 
                                <p key={`unit-info-pane-${unit.unitId}-field-${value[0]}`}>
                                    <span className="font-semibold text-zinc-200/80">{unitKeyToDisplayable[value[0] as keyof typeof unitKeyToDisplayable]}:</span> <span className="text-zinc-200/90">{value[1]}</span>
                                </p>
                            )}
                        </div>
                    )} */}
                    <RecordDetail
                        unit={data.find((u) => u.unitId === unitPane)}
                    />
                </div>
            )
            : (
                <div>
                    <FilterBar />
                    <RecordList data={data} />
                </div>
            ) }
        </Section>
    )
}