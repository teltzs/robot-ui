"use client";

import { Cell } from './cell';
import { API_BASE_URL } from '../config/api';

export function Grid({activeCell, onActiveCellChange, robotFacing, onRobotIdChange, onRobotExistsChange, onRobotFacingChange}: {activeCell: number, onActiveCellChange: (i: number) => void, robotFacing: string, robotExists: boolean, robotId: string | null, onRobotIdChange: (id: string) => void, onRobotExistsChange: (exists: boolean) => void, onRobotFacingChange: (facing: string) => void}) {
    const ROWS = 5;
    const COLS = 5;
    
    async function handleClick(i: number) {
        onActiveCellChange(i);
        onRobotFacingChange('north'); // Default robot orientation when placed
        
        const createResponse = await fetch(`${API_BASE_URL}/robots`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}),
        });
        const createResult = await createResponse.json();

        if (createResult && createResult.id) {
            const robotId = createResult.id;
            
            const historyResponse = await fetch(`${API_BASE_URL}/robots/${robotId}/history`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    x: i % COLS,
                    y: Math.floor(i / COLS),
                    orientation: 'north'
                }),
            });

            const historyResult = await historyResponse.json();

            if (historyResult) {
                onRobotIdChange(robotId);
                onRobotExistsChange(true);
            }
        }
    }

    return (
            <div className='flex flex-col-reverse aspect-square h-150 grid-container'>
                {Array.from({length: ROWS}).map((_, row) => (
                    <div key={row} className='flex flex-row'>
                        {Array.from({length: COLS}).map((_, col) => {
                            const i = row * COLS + col;
                            return (
                                <Cell key={i} onClick={() => handleClick(i)} active={activeCell === i} row={row} col={col} robotFacing={robotFacing} />
                            );
                        })}
                    </div>
                ))}
            </div>
    )
}
