export const neighbors = ["Jacinta", "Tomás", "Luz"];
export const hours = {
  pick: 1,
  eat: 2,
  give: 1,
  plant: 1,
  draw: 2,
  hide: 2,
  alarm: 2,
};
export function season(seed = 0) {
  return {
    day: 1,
    phase: "day",
    field: 5,
    grain: 0,
    seeds: 0,
    planted: [],
    raidLoss: null,
    ate: false,
    hunger: 0,
    gifts: [],
    light: 6,
    water: 2,
    well: 3,
    cache: 0,
    alarm: false,
    answered: [],
    ignored: [],
    order: seed % 2,
    night: "",
    reply: "",
    fatigue: 0,
    encounters: [],
    meals: 0,
    violence: 0,
  };
}
export function reason(s, a) {
  if (!(a in hours)) return "";
  if (a === "draw" && s.water >= 3) return "La jarra está llena";
  if (a === "draw" && !s.well) return "Se secó el pozo";
  if (a === "eat" && s.ate) return "Ya comiste hoy";
  if (a === "pick" && !s.field) return "Sólo queda rastrojo";
  if (a === "give" && s.gifts.includes(s.day))
    return neighbors[s.day - 1] + " ya recibió su parte";
  if (a === "hide" && s.cache) return "Hay una mazorca oculta bajo la cama";
  if (a === "alarm" && s.alarm) return "Las latas ya cuelgan de la puerta";
  if (s.light < hours[a]) return "Falta luz · Vuelve a casa y pulsa N";
  if (["plant", "eat", "give", "hide"].includes(a) && !s.grain)
    return "No llevas maíz · " + s.field + " en la milpa";
  if (["plant", "eat"].includes(a) && !s.water)
    return "Jarra vacía · Pozo al fondo, entre los muros";
  return "";
}
export function nightOffer(s) {
  if (s.reply) return "";
  if (s.night === "water")
    return s.water ? "Dar un jarro de agua" : "No queda agua";
  if (s.night === "watch") return "Hacer guardia · mañana pierdes 2 h";
  return "";
}
function respond(s) {
  if (s.reply || !nightOffer(s)) return false;
  if (s.night === "water") {
    if (!s.water) return false;
    s.water--;
    s.reply = "JACINTA — Si vienen, los entretengo en la cuesta.";
  } else {
    s.fatigue = 2;
    s.reply = "TOMÁS — Anda a descansar. Ya tendí las latas por ti.";
    s.alarm = true;
  }
  s.answered.push(s.night);
  return true;
}
export function act(s, a) {
  if (s.phase === "night") {
    if (a === "answer") return respond(s);
    if (a !== "wake") return false;
    if (!s.reply && s.night !== "quiet") s.ignored.push(s.night);
    s.day++;
    s.ate = false;
    s.phase = "day";
    s.light = 6 - s.fatigue;
    s.fatigue = 0;
    s.reply = "";
    s.night = "";
    return true;
  }
  if (s.phase !== "day") return false;
  if (a === "recover" && s.cache) {
    s.grain++;
    s.cache--;
    return true;
  }
  if (a === "sleep") {
    if (!s.ate) s.hunger++;
    s.phase = s.hunger === 3 ? "lost" : "raid";
    s.raidLoss = null;
    return true;
  }
  if (!Object.hasOwn(hours, a) || reason(s, a)) return false;
  s.light -= hours[a];
  if (a === "pick") {
    s.field--;
    s.grain++;
  }
  if (a === "draw") {
    const n = Math.min(2, 3 - s.water, s.well);
    s.well -= n;
    s.water += n;
  }
  if (a === "alarm") s.alarm = true;
  if (a === "hide") {
    s.grain--;
    s.cache++;
  }
  if (a === "give") {
    s.grain--;
    s.gifts.push(s.day);
  }
  if (a === "plant") {
    s.grain--;
    s.water--;
    s.seeds++;
    s.planted.push(s.day);
  }
  if (a === "eat") {
    s.grain--;
    s.water--;
    s.ate = true;
    s.meals++;
  }
  return true;
}
// All three evenings have a playable confrontation. Only a resolved
// confrontation allows the next morning, and only the third can end the run.
export function resolveEncounter(s, outcome) {
  if (s.phase !== "raid") return false;
  s.encounters.push(outcome);
  if (outcome === "fight") s.violence++;
  if (s.day === 3) {
    s.phase = "finished";
    return true;
  }
  s.phase = "night";
  const event = (s.day + s.order) % 2 ? "water" : "watch";
  const paid = event === "water" ? s.gifts.includes(1) : s.alarm;
  s.night = paid ? "quiet" : event;
  return true;
}

export function record(s) {
  const lines = [];
  if (s.seeds)
    lines.push(
      s.seeds === 1
        ? "Quedó una semilla bajo la tierra."
        : "Quedaron " + s.seeds + " semillas bajo la tierra.",
    );
  else lines.push("El surco quedó vacío.");
  if (s.cache) lines.push("Bajo la cama quedó maíz para mañana.");
  if (s.gifts.length)
    lines.push(
      "Compartiste con " +
        s.gifts.map((n) => neighbors[n - 1]).join(", ") +
        ".",
    );
  if (s.ignored.includes("water"))
    lines.push("Jacinta volvió con el jarro vacío.");
  if (s.answered.includes("watch")) lines.push("Tomás guardó contigo la casa.");
  if (s.raidLoss === "field") lines.push("Al alba faltaba otra mazorca en la milpa.");
  else if (s.raidLoss === "grain") lines.push("Se llevaron una mazorca de tus provisiones.");
  else if (s.raidLoss === "empty") lines.push("Revolvieron el patio, pero no encontraron grano en pie.");
  return lines.join(" ");
}
export function settle(s) {
  if (s.phase !== "raid") return "";
  if (s.gifts.includes(3))
    return "Luz salió al camino. «Ya pagaron», dijo. Y le creyeron.";
  if (s.grain) {
    s.grain--;
    return "Le diste una mazorca. La guardó bajo la camisa.";
  }
  if (s.field) {
    s.field--;
    return "Cortó una de las que dejaste en pie.";
  }
  if (s.seeds) {
    s.seeds--;
    s.planted.pop();
    return "Desenterró la semilla con la punta de la bota.";
  }
  return "";
}

// A family can retreat safely without keeping everything it leaves outside.
// Resolve exactly once, even if several ending conditions are reached together.
export function abandonProperty(s) {
  if (s.phase !== "raid" || s.raidLoss !== null) return;
  if (s.field > 0) {
    s.field--;
    s.raidLoss = "field";
  } else if (s.grain) {
    s.grain--;
    s.raidLoss = "grain";
  } else s.raidLoss = "empty";
}
export function jacintaWarned(s) {
  return s.gifts.includes(1) || s.answered.includes("water");
}
