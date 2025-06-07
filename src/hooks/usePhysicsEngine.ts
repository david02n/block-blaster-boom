import { useRef, useEffect } from 'react';
import { Engine, Render, World, Runner, Mouse, MouseConstraint, Events, Body } from 'matter-js';
import { createBuilding, createGround, createCatapult } from '../utils/gameObjects';
import { CHINA_BUILDING } from '../utils/buildingLayouts';

// Debug helper to log body info
const logBody = (body: Matter.Body, prefix = '') => {
  console.log(`${prefix} ${body.label || 'body'}:`, 
    `x: ${body.position.x.toFixed(1)}`, 
    `y: ${body.position.y.toFixed(1)}`,
    `vx: ${body.velocity.x.toFixed(2)}`,
    `vy: ${body.velocity.y.toFixed(2)}`,
    `speed: ${Body.getSpeed(body).toFixed(2)}`
  );
};

export const usePhysicsEngine = (sceneRef: React.RefObject<HTMLDivElement>) => {
  const engineRef = useRef<Engine>();
  const renderRef = useRef<Render>();
  const runnerRef = useRef<Runner>();

  useEffect(() => {
    if (!sceneRef.current) return;

    // Use fixed dimensions instead of responsive sizing
    const canvasWidth = 1200;
    const canvasHeight = 600;

    // Create engine with proper configuration
    const engine = Engine.create();
    
    // Configure engine settings
    engine.gravity.y = 0.8;
    engine.enableSleeping = true;
    engine.positionIterations = 6;
    engine.velocityIterations = 4;
    engine.constraintIterations = 2;
    engineRef.current = engine;
    engineRef.current = engine;

    // Remove all debug event listeners
    Events.off(engine, 'collisionStart');
    Events.off(engine, 'beforeUpdate');
    Events.off(engine, 'sleepStart');
    Events.off(engine, 'sleepEnd');
    
    // Remove debug helper function
    const logBody = () => {}; // Empty function to prevent errors

    // Create renderer with proper configuration
    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width: canvasWidth,
        height: canvasHeight,
        wireframes: false,
        background: 'transparent',
        showAngleIndicator: false,
        showVelocity: false,
        showSleeping: false, // Disable sleeping visualization
        showCollisions: false,
      },
    });
    renderRef.current = render;
    
    // Start rendering
    Render.run(render);

    // Create and run runner
    const runner = Runner.create();
    runnerRef.current = runner;
    
    // Start the runner
    Runner.run(runner, engine);
    runnerRef.current = runner;

    // Create segmented ground with gaps
    const groundSegments = createGround(canvasWidth, canvasHeight);
    World.add(engine.world, groundSegments);

    const catapult = createCatapult(canvasWidth, canvasHeight);
    World.add(engine.world, catapult);

    // Create building with layout
    const groundY = canvasHeight - 35; // Ground is 35px up from bottom
    const groundHeight = 10;
    const buildingBlocks = createBuilding(
      CHINA_BUILDING,
      (canvasWidth * 0.75) + 25, // Position building 75% across the screen + 25px
      groundY,
      groundHeight
    );
    

    
    World.add(engine.world, buildingBlocks);

    // Add mouse control
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false,
        },
      },
    });
    World.add(engine.world, mouseConstraint);

    // Start the engine and renderer
    Runner.run(runner, engine);
    Render.run(render);

    return () => {
      // Remove all event listeners
      Events.off(engine, 'collisionStart');
      Events.off(engine, 'beforeUpdate');
      Events.off(engine, 'sleepStart');
      Events.off(engine, 'sleepEnd');
      
      if (renderRef.current) {
        Render.stop(renderRef.current);
      }
      if (runnerRef.current && engineRef.current) {
        Runner.stop(runnerRef.current);
        Engine.clear(engineRef.current);
      }
    };
  }, [sceneRef]);

  const recreateBuildings = () => {
    if (!engineRef.current || !renderRef.current) return;

    // Use fixed dimensions
    const canvasWidth = 1200;
    const canvasHeight = 600;
    const groundLevel = canvasHeight - 10;

    // Create building with layout
    const groundY = canvasHeight - 35; // Ground is 35px up from bottom
    const groundHeight = 10;
    const buildingBlocks = createBuilding(
      CHINA_BUILDING,
      canvasWidth * 0.75, // Position building 75% across the screen
      groundY,
      groundHeight
    );
    World.add(engineRef.current.world, buildingBlocks);
  };

  const removeBodiesExceptStatic = () => {
    if (!engineRef.current) return;

    const bodiesToRemove = engineRef.current.world.bodies.filter(
      body => body.label !== 'ground' && body.label !== 'catapult'
    );
    World.remove(engineRef.current.world, bodiesToRemove);
  };

  return {
    engineRef,
    renderRef,
    recreateBuildings,
    removeBodiesExceptStatic,
  };
};
