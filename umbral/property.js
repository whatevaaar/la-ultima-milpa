import * as M from "three/webgpu";

// Small, diegetic state cues. These groups have no collision and never participate
// in the static house batch; their silhouettes use the same carved palette.
export function buildProperty({ world, group, shape, tube, wood, iron, gold }) {
  const jug = group(world, -2.46, 0.94, 2.47);
  jug.name = "Jarra de la casa";
  // Uncapped, low-poly clay vessel: the water itself moves, not a HUD meter.
  const clay = new M.CylinderGeometry(1, .82, 1, 12, 1, true);
  const shell = shape(jug, 0xa65c36, 0, .11, 0, .14, .22, .14, clay);
  shell.material = shell.material.clone();
  shell.material.side = M.DoubleSide;
  shape(jug, 0x40251b, 0, .008, 0, .115, .016, .115, tube);
  const rim = new M.TorusGeometry(1, .12, 5, 12);
  shape(jug, 0xbd7949, 0, .22, 0, .14, .14, .14, rim).rotation.x = Math.PI / 2;
  const water = shape(jug, 0x537e76, 0, .19, 0, .125, .008, .125, tube);
  water.name = "Agua de la casa";

  const bed = group(world, -1.76, .08, 3.81);
  bed.name = "Reserva envuelta";
  shape(bed, 0x996f47, 0, .03, 0, .33, .105, .24);
  shape(bed, gold, 0, .09, -.025, .19, .075, .12, tube).rotation.z = Math.PI / 2;
  shape(bed, wood, 0, .085, .08, .025, .12, .025);

  const seeds = Array.from({ length: 5 }, (_, i) => {
    const plot = group(world, 2.3 + i * .41, .038, -2.42);
    plot.name = "Surco sembrado " + (i + 1);
    // Shallow irregular disturbed soil rather than a protruding disc.
    const land = new M.CylinderGeometry(1, 1, 1, 7);
    shape(plot, 0x785439, 0, .012, 0, .22, .035, .31, land).rotation.y = i * .8;
    const damp = shape(plot, 0x42312a, 0, .033, 0, .20, .012, .29, land);
    damp.rotation.y = i * .8;
    for (let j = 0; j < 7; j++) {
      const a = j * Math.PI * 2 / 7;
      shape(plot, 0x70523c, Math.sin(a) * .20, .027, Math.cos(a) * .29,
        .055, .025, .06, land).rotation.y = a;
    }
    damp.name = "Tierra húmeda";
    const cracks = group(plot, 0, .034, 0);
    for (const sign of [-1, 1]) {
      shape(cracks, 0x342820, sign * .065, 0, 0, .025, .01, .22).rotation.y = sign * .7;
    }
    cracks.name = "Tierra seca";
    // Different silhouettes, not just wet/dry ground, communicate growth.
    const sprout=group(plot,0,.045,0);sprout.name="Brote de maíz";
    const mature=group(plot,0,.045,0);mature.name="Maíz maduro";
    const wilted=group(plot,0,.045,0);wilted.name="Brote marchito";
    shape(sprout,0x648342,0,.15,0,.027,.3,.027,tube);
    for(const sign of [-1,1]){
      shape(sprout,0x76944b,sign*.075,.16,0,.20,.025,.075).rotation.z=sign*.65;
      shape(wilted,0x82613b,sign*.09,.065,0,.20,.022,.052).rotation.z=sign*-.22;
    }
    shape(mature,0x998759,0,.68,0,.055,1.35,.055,tube);
    for(let j=0;j<5;j++){
      const sign=j%2?1:-1;
      shape(mature,0xa28d50,sign*.18,.28+j*.19,0,.44,.035,.1).rotation.z=sign*.42;
    }
    for(const sign of [-1,1]){
      shape(mature,gold,sign*.075,.66+sign*.13,0,.08,.23,.075,tube).rotation.z=sign*.22;
      shape(mature,0xa29451,sign*.12,.57+sign*.13,0,.065,.16,.095).rotation.z=sign*.33;
    }
    return { plot, damp, cracks, sprout, mature, wilted };
  });

  // A single bare plate and crumbs mark a meal, not an inexhaustible tortilla.
  const crumbs = group(world, -1.15, .966, 2.47);
  crumbs.name = "Restos de tortilla";
  for (let i = 0; i < 7; i++) {
    shape(crumbs, 0xe3bb72, Math.sin(i * 3.7) * .075, 0,
      Math.cos(i * 2.3) * .07, .014 + i * .002, .008, .013).rotation.y = i;
  }

  const returned = group(world, 1.45, 1.21, 1.76);
  returned.name = "Cartuchos de Tomás";
  for (const x of [-.045, .045]) {
    shape(returned, gold, x, .01, 0, .018, .07, .018, tube).rotation.x = Math.PI / 2;
    shape(returned, iron, x, .01, -.039, .018, .014, .018, tube).rotation.x = Math.PI / 2;
  }

  return {
    plots: seeds.map(p => p.plot),
    update(s) {
      water.visible = s.water > 0;
      water.position.y = .035 + s.water * .05;
      bed.visible = s.cache > 0;
      crumbs.visible = s.ate;
      returned.visible = s.phase === "day" && s.ammoGift;
      seeds.forEach(({plot, damp, cracks, sprout, mature, wilted}, i) => {
        const crop=s.cropPlots[i];
        plot.visible=!!crop;
        const fresh=crop?.stage==="seed"&&crop.planted===s.day || crop?.stage==="sprout"&&crop.watered;
        damp.visible=!!fresh;
        cracks.visible=!fresh;
        sprout.visible=crop?.stage==="sprout";
        mature.visible=crop?.stage==="ripe";
        wilted.visible=crop?.stage==="wilted";
      });
    },
  };
}
