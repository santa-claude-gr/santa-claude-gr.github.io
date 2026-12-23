"use strict";

// Made-up or rough assumptions for a demo. Nothing here is measured.
const KM_PER_UNIT = 0.02;       // map scale: 1 map unit = 20 m, so the map is 24 km wide
const SLEIGH_KG_PER_KM = 3;     // made up: roughly a small helicopter
const DRONE_WH_PER_KM = 25;     // rough: small delivery drone
const GRID_KG_PER_KWH = 0.3;    // rough: electricity grid

// Timing of a run, in seconds
const RUN = 19.5, FIRST_LAUNCH = 1.2, LAUNCH_GAP = 1.6, OUT = 2.8, DROP = 0.5, BACK = 2.8;

const START = { x: 120, y: 90 }, END = { x: 1080, y: 90 };
const HOUSES = [
  { name: "Eleni", gift: "Unlimited Claude usage", x: 100, y: 520, wall: "#F7EEDA", art: "art-ticket" },
  { name: "Alex", gift: "Teddy bear with a red ribbon", x: 225, y: 655, wall: "#E9CFA6", art: "art-teddy" },
  { name: "Sam", gift: "Wooden train set", x: 365, y: 515, wall: "#DDE3E0", art: "art-train" },
  { name: "Jo", gift: "Kite", x: 505, y: 655, wall: "#F7EEDA", art: "art-kite" },
  { name: "Max", gift: "Football", x: 650, y: 520, wall: "#E9CFA6", art: "art-football" },
  { name: "Maria", gift: "Tambourine", x: 785, y: 655, wall: "#DDE3E0", art: "art-tambourine" },
  { name: "Nikos", gift: "Coal", x: 915, y: 510, wall: "#F7EEDA", art: "art-coal" },
  { name: "Petros", gift: "Socks", x: 1060, y: 645, wall: "#E9CFA6", art: "art-sock" },
];

const $ = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => v * v * (3 - 2 * v);
const mix = (a, b, v) => ({ x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sleighAt = t => mix(START, END, clamp(t / RUN));
const hatchAt = (t, dx) => ({ x: sleighAt(t).x + dx, y: START.y + 60 });

// One planned flight per house: out at the front of the sleigh, back in at the rear, where the sleigh is by then.
const flights = HOUSES.map((h, i) => {
  const launch = FIRST_LAUNCH + i * LAUNCH_GAP;
  const land = launch + OUT + DROP;
  const home = land + BACK;
  const from = hatchAt(launch, 60), to = hatchAt(home, -70), hover = { x: h.x + 64, y: h.y - 100 };
  return { launch, land, home, from, to, hover, length: dist(from, hover) + dist(hover, to) };
});

// Shortest route from START past every house to END, so the comparison is fair to the sleigh.
function shortestRoute(at, left) {
  if (!left.length) return dist(at, END);
  return Math.min(...left.map(h => dist(at, h) + shortestRoute(h, left.filter(o => o !== h))));
}
const kgSleighOnly = shortestRoute(START, HOUSES) * KM_PER_UNIT * SLEIGH_KG_PER_KM;
const kgWithDrones = dist(START, END) * KM_PER_UNIT * SLEIGH_KG_PER_KM
  + flights.reduce((sum, f) => sum + f.length, 0) * KM_PER_UNIT * DRONE_WH_PER_KM / 1000 * GRID_KG_PER_KWH;

// The whole simulation state follows from the time; map, counters, log and CO2 all read it.
function stateAt(t) {
  const drones = flights.map(f => {
    const phase = t < f.launch ? "waiting" : t >= f.home ? "home" : "air";
    const pos = t < f.launch + OUT ? mix(f.from, f.hover, ease(clamp((t - f.launch) / OUT)))
      : mix(f.hover, f.to, ease(clamp((t - f.land) / BACK)));
    return { phase, pos, landed: t >= f.land, fall: clamp((t - f.launch - OUT) / DROP), credit: clamp((t - f.land) / 0.6) };
  });
  return {
    t, drones,
    launched: drones.filter(d => d.phase !== "waiting").length,
    air: drones.filter(d => d.phase === "air").length,
    delivered: drones.filter(d => d.landed).length,
    share: drones.reduce((sum, d) => sum + d.credit, 0) / drones.length, // each landed present earns 1/8
  };
}

const O = 'stroke="#3B2A1E" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const droneSvg = `<g ${O}>
  <path d="M-42-8L-14 4M42-8L14 4M-34 16L-14 8M34 16L14 8" stroke-width="4"/>
  <g class="rotor" fill="#BFD3DC" fill-opacity=".85" stroke-width="2"><ellipse cx="-43" cy="-11" rx="20" ry="4"/><ellipse cx="43" cy="-11" rx="20" ry="4"/><ellipse cx="-36" cy="13" rx="17" ry="4"/><ellipse cx="36" cy="13" rx="17" ry="4"/></g>
  <path d="M-12-12q-10-8-9-24M-20-24l-10-5M12-12q10-8 9-24M20-24l10-5" fill="none" stroke="#8A6414" stroke-width="4"/>
  <ellipse cy="5" rx="21" ry="17" fill="#C99A66"/>
  <circle cx="-8" cy="0" r="2.6" fill="#3B2A1E"/><circle cx="8" cy="0" r="2.6" fill="#3B2A1E"/>
  <circle cy="9" r="6.5" fill="#D8302F"/>
  <path d="M-12-13Q-4-40 18-30Q8-28 12-13z" fill="#A32A2A"/><circle cx="19" cy="-29" r="4.5" fill="#fff" stroke-width="2"/>
  <rect x="-15" y="-16" width="30" height="7" rx="3.5" fill="#fff" stroke-width="2"/></g>`;

$("trees").innerHTML = [[165, 500], [290, 560], [440, 520], [575, 590], [735, 500], [850, 570], [1000, 500], [1150, 520], [40, 620], [690, 690], [395, 690], [975, 690]]
  .map(([x, y]) => `<path d="M${x} ${y}v-10M${x} ${y - 8}q-13-6-9-26q4-20 9-28q5 8 9 28q4 20-9 26z"/>`).join("");
$("houses").innerHTML = HOUSES.map(h => `<g transform="translate(${h.x} ${h.y})" ${O}>
  <rect x="-38" y="-52" width="76" height="52" fill="${h.wall}"/><rect x="16" y="-90" width="12" height="26" fill="#B5613C"/>
  <path d="M-48-50L0-88L48-50z" fill="#C06B45"/><path d="M-8 0v-26q8-10 16 0V0z" fill="#4A6580"/>
  <g class="win" stroke-width="2"><rect x="-30" y="-40" width="14" height="14"/><rect x="16" y="-40" width="14" height="14"/></g>
  <g class="sign"><rect x="-46" y="6" width="92" height="34" rx="8" fill="#FBF4E3" stroke-width="2"/>
  <text class="name" y="31" stroke="none">${h.name}</text></g></g>`).join("");
$("parcels").innerHTML = HOUSES.map(h => `<g><use href="#${h.art}" x="-24" y="-46" width="48" height="48"/></g>`).join("");
$("drones").innerHTML = HOUSES.map(() => `<g>${droneSvg}</g>`).join("");
$("log").innerHTML = HOUSES.map(h => `<li><svg class="box" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4"/><path d="M6 12l5 5L19 6"/></svg><svg class="art" aria-hidden="true"><use href="#${h.art}"/></svg><span><b>${h.name}</b>${h.gift}</span><span class="state"></span></li>`).join("");
$("assume").textContent = `Made-up assumptions: ${1200 * KM_PER_UNIT} km map, sleigh ${SLEIGH_KG_PER_KM} kg CO2/km, drone ${DRONE_WH_PER_KM} Wh/km, grid ${GRID_KG_PER_KWH} kg/kWh.`;

const windows = document.querySelectorAll(".win"), rows = $("log").children;
const place = (el, p) => el.setAttribute("transform", `translate(${p.x} ${p.y})`);

function render(s) {
  const bob = Math.sin(s.t * 3) * 4;
  place($("sleigh"), { x: sleighAt(s.t).x, y: START.y + bob });
  s.drones.forEach((d, i) => {
    const h = HOUSES[i], drone = $("drones").children[i], parcel = $("parcels").children[i];
    drone.style.display = d.phase === "air" ? "" : "none";
    parcel.style.display = d.phase === "waiting" ? "none" : "";
    place(drone, d.pos);
    drone.querySelector(".rotor").style.opacity = Math.sin(s.t * 60 + i) > 0 ? 1 : 0.55;
    const carried = { x: d.pos.x, y: d.pos.y + 62 };
    place(parcel, d.fall ? mix({ x: h.x + 64, y: h.y - 38 }, { x: h.x + 64, y: h.y }, d.fall * d.fall) : carried);
    windows[i].setAttribute("fill", d.landed ? "#F2C14E" : "#8C98A0");
    rows[i].className = d.landed ? "done" : d.phase;
    rows[i].lastElementChild.textContent = d.landed ? "Delivered" : d.phase === "air" ? "In flight" : "Waiting";
  });
  $("launched").textContent = s.launched;
  $("air").textContent = s.air;
  $("delivered").textContent = s.delivered;
  const a = (kgSleighOnly * s.share).toFixed(1), b = (kgWithDrones * s.share).toFixed(1);
  $("kgSleigh").textContent = a;
  $("kgDrones").textContent = b;
  $("saved").textContent = (a - b).toFixed(1); // from the shown figures, so the sum always adds up
  $("barSleigh").style.width = 100 * s.share + "%";
  $("barDrones").style.width = 100 * s.share * kgWithDrones / kgSleighOnly + "%";
}

let running = false;
$("go").addEventListener("click", () => {
  if (running) return;
  running = true;
  $("go").setAttribute("aria-disabled", "true");
  $("go").textContent = "Reindeers in flight";
  const began = performance.now();
  requestAnimationFrame(function frame(now) {
    const t = Math.max(0, Math.min(RUN, (now - began) / 1000));
    render(stateAt(t));
    if (t < RUN) return requestAnimationFrame(frame);
    running = false;
    $("go").removeAttribute("aria-disabled");
    $("go").textContent = "Engage the Reindeers again";
  });
});
render(stateAt(0));
