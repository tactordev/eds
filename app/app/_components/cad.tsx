"use client";
import { useActionState, useEffect, useState } from "react";
import Section from "./section";
import { CADLog, Form, PersonFields, VehicleFields } from "@/types/cad";
import Input from "@/components/input";
import { title } from "@/lib/formatters";
import { PlusIcon } from "lucide-react";

function save() {
    return;
}

export default function Cad(
    {
        data,
        link
    }: {
        data: CADLog[];
        link: Record<string, (...args: any[]) => any>
    }
) {
    const [state, action, isSaving] = useActionState(save, undefined);
    const [newFormDropdown, setNewFormDropdown] = useState<boolean>(false);
    const [curLog, setCurLog] = useState<number>(-1);

    useEffect(() => {
        console.log("CAD Logs updated...", data);

    }, [data]);


    return (
        <Section title="CAD" className="gap-2 overflow-y-auto custom-scrollbar-small">
            <div className="flex flex-row w-full justify-between border-b border-zinc-400/10 pb-2">
                <div>
                    {
                        data.map((c: CADLog, i: number) =>
                            <p onClick={() => setCurLog(c.logId)} key={`cad_log_selector_${i}`} className={`${curLog === c.logId ? "bg-zinc-200/5" : "bg-zinc-200/1" } border-1 border-zinc-200/2 shadow-sm backdrop-blur-md select-none font-mono tabular-nums px-4 py-0.5 text-sm rounded-sm transition-colors duration-200 hover:bg-zinc-200/3 hover:cursor-pointer w-fit`}>
                                { c.logId }
                            </p>
                        )
                    }
                </div>
                <div className="flex flex-row max-w-7 relative group bg-zinc-200/1 px-1 py-0.5 hover:bg-zinc-200/5 border-1 border-zinc-200/2 shadow-sm backgrop-blur-md select-none rounded-sm w-fit transition-all duration-200">
                    <PlusIcon onClick={() => setNewFormDropdown(!newFormDropdown)} className="w-full h-full text-zinc-200/40 hover:text-zinc-200/60  hover:cursor-pointer" />
                    {
                        newFormDropdown && (
                            <div className="absolute top-full mt-2 right-0 bg-zinc-200/1 px-1 py-1 border-1 border-zinc-200/2 shadow-sm rounded-sm backdrop-blur-md select-none">
                                <p onClick={() => link.addForm(curLog, "vehicle")} className="text-xs text-zinc-200/40 hover:text-zinc-200/60 hover:scale-102 active:scale-98 transition-all duration-100 hover:cursor-pointer px-4 py-1 hover:bg-zinc-200/5 rounded-md transition-colors duration-200">
                                    Vehicle
                                </p>
                                <p onClick={() => link.addForm(curLog, "victim")} className="text-xs text-zinc-200/40 hover:text-zinc-200/60 hover:scale-102 active:scale-98 transition-all duration-100 hover:cursor-pointer px-4 py-1 hover:bg-zinc-200/5 rounded-md transition-colors duration-200">
                                    Victim
                                </p>
                                <p onClick={() => link.addForm(curLog, "suspect")} className="text-xs text-zinc-200/40 hover:text-zinc-200/60 hover:scale-102 active:scale-98 transition-all duration-100 hover:cursor-pointer px-4 py-1 hover:bg-zinc-200/5 rounded-md transition-colors duration-200">
                                    Suspect
                                </p>
                            </div>
                        )
                    }
                </div>
            </div>

            <div className="gap-2 flex flex-col overflow-y-auto custom-scrollbar-small justify-center items-start mt-4">
                {
                    data.find((l: CADLog, i: number) => 
                        l.logId === curLog
                    )?.forms.map((f: Form, i: number) =>
                        <div key={`cad_log_${curLog}_forms_${i}`} className="bg-zinc-800/10 px-4 py-4 flex flex-row w-full flex-wrap gap-2">
                            <p className="flex w-full text-lg text-zinc-300/80">{title(f.formType)}</p>
                            {
                                Object.keys(f.fields).map((fi: string, i: number) =>
                                    <Input key={`cad_log_${curLog}_forms_${i}_field_${fi}`} disabled={isSaving} name={`field-${fi}`} defaultValue={f.fields[fi as keyof typeof f.fields] as string} placeholder={fi}>
                                        <p className="text-sm text-zinc-300/80">{title(fi, "camel")}</p>
                                    </Input>
                                )
                            }
                        </div>
                    )
                }
            </div>
        </Section>
    )
}