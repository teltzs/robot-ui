"use client";

import { Bot, ChevronUp, ChevronDown, ChevronRight, ChevronLeft } from "lucide-react";

export function Robot({ facing }: { facing: string }) {

    return (
        <div className="grid grid-cols-3 grid-rows-3 aspect-square w-fit h-fit content-center justify-items-center">
            <div className="w-full h-fill"></div>
            {facing === "north" ? <ChevronUp /> : <div className="w-full h-fill"></div>}
            <div className="w-full h-fill" justify-self-auto="true"></div>
            {facing === "west" ? <ChevronLeft /> : <div className="w-full h-fill"></div>}
            <Bot size={24} />
            {facing === "east" ? <ChevronRight /> : <div className="w-full h-fill"></div>}
            <div className="w-full h-fill" justify-self-auto="true"></div>
            {facing === "south" ? <ChevronDown /> : <div className="w-full h-fill"></div>}
            <div className="w-full h-fill" justify-self-auto="true"></div>
        </div>
    );
}
