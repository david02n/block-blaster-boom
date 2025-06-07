import { Bodies, Body, Constraint, World, Engine } from 'matter-js';

export const createGround = (canvasWidth: number, canvasHeight: number) => {
  // Create segmented ground with gaps - positioned 25px up from bottom
  const groundY = canvasHeight - 35; //ed up 25px from bottom
  const groundHeight = 10
  const grounds = [];
  
  // Left ground segment (under catapult area) - fixed positioning
  const leftGroundWidth = 540; // Fixed width instead of percentage
  const leftGround = Bodies.rectangle(leftGroundWidth / 2, groundY, leftGroundWidth, groundHeight, {
    isStatic: true,
    label: 'ground',
    render: {
      fillStyle: '#8B4513',
      strokeStyle: '#654321',
      lineWidth: 1,
    },
  });
  grounds.push(leftGround);
  
  // Right ground segment (under building area) - fixed positioning
  const rightGroundStart = 720; // Fixed position instead of percentage
  const rightGroundWidth = 480; // Fixed width instead of percentage
  const rightGround = Bodies.rectangle(
    rightGroundStart + rightGroundWidth / 2, 
    groundY, 
    rightGroundWidth, 
    groundHeight, 
    {
      isStatic: true,
      label: 'ground',
      render: {
        fillStyle: '#8B4513',
        strokeStyle: '#654321',
        lineWidth: 1,
      },
    }
  );
  grounds.push(rightGround);
  
  return grounds;
};

export const createCatapult = (canvasWidth: number, canvasHeight: number) => {
  // Fixed position for catapult
  const x = 240; // Fixed position instead of percentage
  const groundLevel = canvasHeight - 10;
  const catapultHeight = 180; // Increased height again to position catapult even higher
  const y = groundLevel - catapultHeight; // This will position the catapult much higher above ground
  
  return Bodies.rectangle(x, y, 120, 120, {
    isStatic: true,
    label: 'catapult',
    render: {
      fillStyle: '#8B4513',
      sprite: {
        texture: '/lovable-uploads/cdb2d2c0-0e95-4dcd-8c9f-832245349c16.png',
        xScale: 0.6,
        yScale: 0.6,
      }
    },
  });
};

export const createBomb = (x: number, y: number) => {
  return Bodies.circle(x, y, 30, {
    label: 'bomb',
    restitution: 0.3,
    friction: 0.4,
    density: 1.5,
    render: {
      fillStyle: '#FF0000',
      sprite: {
        texture: '/lovable-uploads/ee772c58-4b67-4dfa-8718-a30d36b28466.png',
        xScale: 0.16,
        yScale: 0.16,
      }
    },
  });
};

export const createBuilding = (layout: any, x: number, groundY: number, groundHeight: number) => {
  const blockSize = 25; // 25px blocks
  const gap = 2; // 2px gap between blocks
  const totalBlockSize = blockSize + gap;
  
  // Calculate building width in pixels
  const buildingWidth = layout.grid[0].length * totalBlockSize - gap;
  
  // Center the building horizontally at the specified x position
  const buildingBaseX = x - buildingWidth / 2 + blockSize/2;
  
  // Calculate base Y position (top of the building)
  const buildingBaseY = groundY - (layout.grid.length * totalBlockSize) + blockSize/2;

  // Create an array to hold all blocks
  const allBlocks: Body[] = [];

  // Create blocks from grid
  layout.grid.forEach((row, rowIndex) => {
    row.forEach((blockType, colIndex) => {
      if (blockType === 0) return; // Skip empty spaces

      // Check if this cell is covered by any object
      const isCovered = layout.objects.some((obj: any) =>
        colIndex >= obj.x && colIndex < obj.x + obj.w &&
        rowIndex >= obj.y && rowIndex < obj.y + obj.h
      );
      if (isCovered) return;

      // Calculate block position - ensure perfect alignment
      const blockX = buildingBaseX + (colIndex * totalBlockSize);
      const blockY = buildingBaseY + (rowIndex * totalBlockSize);

      // Create block with adjusted physics properties for stability
      const block = Bodies.rectangle(
        blockX,
        blockY,
        blockSize - 0.5, // Slightly smaller to prevent jitter
        blockSize - 0.5, // Slightly smaller to prevent jitter
        {
          label: 'block',
          restitution: 0.2,
          friction: 0.5,
          density: 0.005,
          slop: 0,          // No slop for precise positioning
          chamfer: { radius: 1 }, // Slight chamfer to prevent corner catching
          render: {
            fillStyle: '#8B4513',
            strokeStyle: '#654321',
            lineWidth: 1,
            visible: true,
            sprite: {
              texture: layout.blockTypes[blockType]?.texture || '',
              xScale: 0.5,
              yScale: 0.5
            }
          },
        }
      );
      allBlocks.push(block);
    });
  });

  // Create character block after all other blocks
  layout.objects.forEach((object: any) => {
    if (object.type === 'character') {
      // Calculate character position relative to the grid
      const charX = buildingBaseX + (object.x * totalBlockSize) + (object.w * totalBlockSize) / 2;
      const charY = buildingBaseY + (object.y * totalBlockSize) + (object.h * totalBlockSize) / 2;

      const characterBlock = Bodies.rectangle(
        charX,
        charY,
        object.w * blockSize - 4,
        object.h * blockSize - 4, // Account for gap
        {
          label: 'character',
          isStatic: false,
          friction: 0.1,
          restitution: 0.2,
          render: {
            visible: true,
            sprite: {
              texture: object.texture,
              xScale: 0.5,
              yScale: 0.5
            }
          },
        }
      );
      allBlocks.push(characterBlock);
    }
  });



  return allBlocks;
};

const getChineseFlagBlockColor = (row: number, col: number, width: number, height: number): string => {
  const redColor = '#DE2910';
  const yellowColor = '#FFDE00';
  
  // Create a pattern that resembles the Chinese flag layout
  const isLargeStarArea = row < height * 0.3 && col < width * 0.3;
  
  // Small stars positions
  const isSmallStar1 = row === Math.floor(height * 0.15) && col === Math.floor(width * 0.4);
  const isSmallStar2 = row === Math.floor(height * 0.25) && col === Math.floor(width * 0.45);
  const isSmallStar3 = row === Math.floor(height * 0.35) && col === Math.floor(width * 0.4);
  const isSmallStar4 = row === Math.floor(height * 0.3) && col === Math.floor(width * 0.35);
  
  // Large star center
  const isLargeStarCenter = row === Math.floor(height * 0.2) && col === Math.floor(width * 0.2);
  
  if (isLargeStarCenter || isSmallStar1 || isSmallStar2 || isSmallStar3 || isSmallStar4) {
    return yellowColor;
  }
  
  // Some yellow blocks near star areas to create star-like patterns
  if (isLargeStarArea && (row + col) % 4 === 0) {
    return yellowColor;
  }
  
  return redColor;
};
