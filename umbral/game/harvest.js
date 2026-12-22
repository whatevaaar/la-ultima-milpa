export const neighbors = ["Jacinta", "Tomás", "Luz"];
export function season() {
  return {
    day: 1,
    phase: "day",
    field: 5,
    grain: 0,
    seeds: 0,
    ate: false,
    hunger: 0,
    gifts: [],
  };
}
export function act(s, action) {
  if (s.phase === "night") {
    if (action !== "wake") return false;
    s.day++;
    s.ate = false;
    s.phase = "day";
    return true;
  }
  if (s.phase !== "day") return false;
  if (action === "pick" && s.field) {
    s.field--;
    s.grain++;
    return true;
  }
  if (action === "sleep") {
    if (!s.ate) s.hunger++;
    s.phase = s.hunger === 3 ? "lost" : s.day === 3 ? "raid" : "night";
    return true;
  }
  if (!s.grain) return false;
  if (action === "eat" && !s.ate) s.ate = true;
  else if (action === "plant") s.seeds++;
  else if (action === "give" && !s.gifts.includes(s.day)) s.gifts.push(s.day);
  else return false;
  s.grain--;
  return true;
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
    return "Desenterró la semilla con la punta de la bota.";
  }
  return "";
}
