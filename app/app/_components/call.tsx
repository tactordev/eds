"use client";
import { useEffect, useState } from "react";
import Section from "./section";
import { Caller } from "@/types/call";

export default function Call(
    {
        data,
        link
    }: {
        data: Caller[];
        link: {
            respond: (call_id: number, response_id: number) => void;
        }
    }
) {
    const calls: Caller[] = data;
    const [curCaller, setCurCaller] = useState<number>((() => {
        if (calls.length > 0) {
            return calls[0].callerId;
        }

        return -1;
    }));

    return (
        <Section title="Call" className="row-span-2 gap-2 overflow-y-auto custom-scrollbar-small">
            <div className="flex flex-row gap-1">
                {
                    calls.map((c: Caller, i: number) =>
                        <p onClick={() => setCurCaller(c.callerId)} key={`caller_selector_${i}`} className={`${curCaller === c.callerId ? "bg-zinc-200/5" : "bg-zinc-200/1" } border-1 border-zinc-200/2 shadow-sm backdrop-blur-md select-none font-mono tabular-nums px-4 py-0.5 text-sm rounded-sm transition-colors duration-200 hover:bg-zinc-200/3 hover:cursor-pointer`}>
                            { c.callerId }
                        </p>
                    )
                }
            </div>
            {
                curCaller === -1 ?
                    <p className="mt-1 text-zinc-300 text-sm">{ data.length === 0 ? "No calls found" : "No call selected" }</p>
                :   <div className="flex flex-col w-full h-full justify-between">
                        <div>
                            <div className="flex flex-col w-full items-center justify-center mb-2">
                                <p className="text-[0.625rem] text-zinc-200/40">Call Connected</p>
                            </div>
                            {
                                (() => {
                                    const call = calls.find((c) => c.callerId === curCaller);
                                    if (!call) { setCurCaller(-1); return <p>Call is no longer active.</p>; }

                                    return <div className="w-full h-fit flex flex-col gap-2">
                                        {
                                            call.transcript.map((message, index) =>
                                                <p key={`caller_message_${index}`} className={`${index % 2 === 0 ? "bg-blue-800/5 self-end" : "bg-zinc-200/3 self-start" } max-w-64 w-fit h-fit px-4 py-1.5 border-1 border-zinc-200/2 shadow-sm rounded-sm text-xs text-zinc-300/90 select-none`}>{message}</p>
                                            )
                                        }
                                    </div>
                                })()
                            }
                        </div>

                        <div className="flex flex-col max-h-42 overflow-y-auto custom-scrollbar-small gap-2 py-2 px-4 my-2 mx-1 bg-zinc-200/1 border-1 border-zinc-200/2 shadow-sm backdrop-blur-md rounded-sm">
                            {
                                (() => {
                                    const call = calls.find((c) => c.callerId === curCaller);
                                    if (!call) { setCurCaller(-1); return <></> };

                                    const latestResponse = call.responses.find((response) => response.response_id === call.latestResponseId) ??
                                        call.initial_responses.find((resp) => resp.response_id === call.latestResponseId) ??
                                        { following_allowed_responses: [-1] }; 
                                    let available_responses = call.latestResponseId === -1 ? call.initial_responses : call.responses.filter((response) => 
                                        latestResponse.following_allowed_responses.includes(response.response_id)
                                    );


                                    
                                    return available_responses.length === 0 ? <p className="text-xs text-zinc-200/40">No responses found.</p>
                                    : call.transcript.length % 2 !== 0 ? <p className="text-xs text-zinc-200/40">Awaiting caller's response.</p>
                                    : available_responses.map((response) =>
                                        <p key={`${call.callerId}-operator_response-${response.response_id}`} className="text-xs px-4 py-1.5 bg-zinc-200/3 border-1 border-zinc-200/2 shadow-sm rounded-sm text-sm text-zinc-300/80 select-none hover:cursor-pointer hover:scale-102 active:scale-98 hover:bg-zinc-200/5 hover:text-white/90 transition-colors duration-200" onClick={() => link.respond(call.callerId, response.response_id)}>{response.sent}</p>
                                    )
                                })()
                            }
                        </div>
                    </div>
            }
        </Section>
    );
}