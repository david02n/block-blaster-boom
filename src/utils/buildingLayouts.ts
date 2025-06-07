export interface BuildingLayout {
  name: string;
  grid: number[][];
  objects: {
    type: string;
    x: number;
    y: number;
    w: number;
    h: number;
    texture: string;
  }[];
  blockTypes: {
    [key: number]: {
      texture: string;
      width: number;
      height: number;
    };
  };
}

export const CHINA_BUILDING: BuildingLayout = {
  name: 'China Pagoda',
  // Ensure each row is properly supported by the row below it
  grid: [
    // Top roof layers (narrow)
    [0,0,0,0,2,2,2,2,2,0,0,0,0],
    [0,0,0,2,2,2,2,2,2,2,0,0,0],
    [0,0,2,2,2,2,2,2,2,2,2,0,0],
    // Main structure (wider)
    [0,2,1,1,1,1,1,1,1,1,1,2,0],
    [2,1,1,1,1,1,1,1,1,1,1,1,2],
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    // Base (widest)
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  objects: [
    {
      type: 'character',
      x: 5,  // Center of the building
      y: 7,  // Positioned on the ground floor
      w: 3,  // Width in grid units
      h: 4,  // Height in grid units (100px)
      texture: '/lovable-uploads/chyna_exporter.png'
    }
  ],
  blockTypes: {
    0: { texture: '', width: 1, height: 1 }, // Empty space
    1: { texture: '/lovable-uploads/chyna_wall.png', width: 1, height: 1 }, // Wall
    2: { texture: '/lovable-uploads/chyna_roof.png', width: 1, height: 1 }, // Roof
    3: { texture: '/lovable-uploads/chyna_door.png', width: 1, height: 2 }  // Door (taller)
  }
};
