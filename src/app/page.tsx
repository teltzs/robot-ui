"use client";

import { Grid } from '../components/grid';
import { Callout, Flex } from '@radix-ui/themes';
import { Button } from '@radix-ui/themes';
import { Section } from '@radix-ui/themes';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';

/**
 * Home page of the application. Displays grid, robot control and reporting buttons.
 */
export default function Home() {
  const [activeCell, setActiveCell] = useState(-1);
  const [robotFacing, setRobotFacing] = useState("north");
  const [robotExists, setRobotExists] = useState(false);
  const [robotId, setRobotId] = useState<string | null>(null);

  const ROWS = 5;
  const COLS = 5;
  const DIRECTIONS_LEFT = ["north", "west", "south", "east"];
  const DIRECTIONS_RIGHT = ["north", "east", "south", "west"];     
  
  const handleRobotIdChange = (id: string) => {
    setRobotId(id);
    document.cookie = `robotId=${id}; path=/; max-age=86400`; // 24 hours
  };

  /**
   * Restores robot to the grid on page refresh.
   * Robot ID is stored in a cookie and used to fetch the previous robot's latest position and orientation.
   */
  useEffect(() => {
    const loadRobotState = async () => {
      const cookies = document.cookie.split(';');
      const robotIdCookie = cookies.find(cookie => cookie.trim().startsWith('robotId='));
      
      if (robotIdCookie) {
        const savedRobotId = robotIdCookie.split('=')[1];
        
        try {          
          const robotResponse = await fetch(`${API_BASE_URL}/robots/${savedRobotId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (!robotResponse.ok) {
            document.cookie = 'robotId=; path=/; expires=';
            return;
          }
          
          const historyResponse = await fetch(`${API_BASE_URL}/robots/${savedRobotId}/history`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (historyResponse && historyResponse.ok) {
            const historyData = await historyResponse.json();

            const latestPosition = historyData[historyData.length - 1];
            
            if (latestPosition) {
              setRobotId(savedRobotId);
              setRobotExists(true);
              setRobotFacing(latestPosition.orientation || 'north');
              
              const cellIndex = latestPosition.y * COLS + latestPosition.x;
              setActiveCell(cellIndex);
            }
          } else {
            console.log('Failed to restore robot to grid, clearing cookie');
            document.cookie = 'robotId=; path=/; expires=';
          }
        } catch (error) {
          console.error('Could not fetch robot state ', error);
        }
      } else {
        console.error('No robot ID stored in cookie');
      }
    };

    loadRobotState();
  }, []);

  /**
   * Keyboard navigation support. Left and right arrow keys change the robot's orientation, up key moves the robot one cell forward.
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Do not respond to keyboard events if robot not placed
      if (activeCell === -1) {
        return;
      }

      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          handleMove();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          handleLeft();
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleRight();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCell, robotId, robotFacing]);

  /**
   * Moves the robot and updates its saved position and orientation.
   */
  async function handleMove() {
    // Ignore move command if robot not on grid
    if (activeCell === -1) {
      return;
    }

    const currentRow = Math.floor(activeCell / COLS);
    const currentCol = activeCell % COLS;
    
    let nextRow = currentRow;
    let nextCol = currentCol;
    
    switch (robotFacing) {
      case "north":
        nextRow = Math.min(currentRow + 1, ROWS - 1);
        break;
      case "south":
        nextRow = Math.max(currentRow - 1, 0);
        break;
      case "east":
        nextCol = Math.min(currentCol + 1, COLS - 1);
        break;
      case "west":
        nextCol = Math.max(currentCol - 1, 0);
        break;
    }
    
    const cellIndex = nextRow * COLS + nextCol;
    
    try {
      const response = await fetch(`${API_BASE_URL}/robots/${robotId}/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          x: nextCol,
          y: nextRow,
          orientation: robotFacing
        }),
      });

      if (response && response.ok) {
        setActiveCell(cellIndex);
      }
    } catch (error) {
      console.error('Could not update robot ', error);
    }
  }

  /**
   * Rotates the robot's facing direction 90 degrees to the left.
   */
  async function handleLeft() {
    // Ignore rotate command if robot not on grid
    if (activeCell === -1) {
      return;
    }

    const currentIndex = DIRECTIONS_LEFT.indexOf(robotFacing);
    const nextIndex = (currentIndex + 1) % 4;
    const nextFacing = DIRECTIONS_LEFT[nextIndex];
    
    setRobotFacing(nextFacing);
    
    if (robotId) {
      const currentRow = Math.floor(activeCell / COLS);
      const currentCol = activeCell % COLS;
      
      try {
        await fetch(`${API_BASE_URL}/robots/${robotId}/history`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            x: currentCol,
            y: currentRow,
            orientation: nextFacing
          }),
        });
      } catch (error) {
        console.error('Could not save rotation ', error);
      }
    }
  }

  /**
   * Rotates the robot's facing direction 90 degrees to the right.
   */
  async function handleRight() {
    // Ignore rotate command if robot not on grid
    if (activeCell === -1) {
      return;
    }
    
    const currentIndex = DIRECTIONS_RIGHT.indexOf(robotFacing);
    const nextIndex = (currentIndex + 1) % 4;
    const nextFacing = DIRECTIONS_RIGHT[nextIndex];
    
    setRobotFacing(nextFacing);
    
    if (robotId) {
      const currentRow = Math.floor(activeCell / COLS);
      const currentCol = activeCell % COLS;
      
      try {
        await fetch(`${API_BASE_URL}/robots/${robotId}/history`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            x: currentCol,
            y: currentRow,
            orientation: nextFacing
          }),
        });
      } catch (error) {
        console.error('Could not save rotation ', error);
      }
    }
  }

  /**
   * Reports the robot's current position and orientation in an alert
   */
  function handleReport() {
    // Ignore report command if robot not on grid
    if (activeCell === -1) {
      return;
    }

    const currentRow = Math.floor(activeCell / COLS);
    const currentCol = activeCell % COLS;
    
    alert(`Robot is at (${currentCol}, ${currentRow}) facing ${robotFacing.toUpperCase()}`);
  }

  return (
    <div>
      <Section>
          <Callout.Root>
            <Callout.Text>
              Click to place the robot, use the buttons or arrows to move
            </Callout.Text>
          </Callout.Root>
        </Section>

      <Grid activeCell={activeCell} onActiveCellChange={setActiveCell} robotFacing={robotFacing} robotExists={robotExists} robotId={robotId} onRobotIdChange={handleRobotIdChange} onRobotExistsChange={setRobotExists} onRobotFacingChange={setRobotFacing} />

      <Section>
        <Flex direction="row" m="4" gap="4" justify="center">
          <Button className="primary-button" onClick={() => handleLeft()}>Left</Button>
          <Button className="primary-button" onClick={handleMove}>Move</Button>
          <Button className="primary-button" onClick={() => handleRight()}>Right</Button>
        </Flex>
        <Flex direction="row" justify="center">
          <Button variant="outline" onClick={handleReport}>Report</Button>
        </Flex>
      </Section>
    </div>
  );
}
