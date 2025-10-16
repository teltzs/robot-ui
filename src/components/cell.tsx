"use client";

import { Robot } from "./robot";

export function Cell({ onClick, active, robotFacing }: { onClick: () => void; active: boolean; row: number; col: number; robotFacing: string; }) {
    return (
        <div className="grid grid-col-1 aspect-square w-full h-full justify-center items-center grid-cell" onClick={onClick}>
            { active ? <Robot facing={robotFacing} /> : <div className="w-fill h-fill"></div> }
        </div>
    );
}
