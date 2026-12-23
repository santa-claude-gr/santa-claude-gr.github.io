// The children. Edit here; the page sorts by score and works out the ranks itself.
//   deeds       points for behaviour alone
//   difficulty  how hard it was to be good in that home, 0 to 100; it boosts the score
//   life        the reason for the difficulty, in one line
//   The final score is worked out: 100 = nicest, 0 = naughtiest.
//   art         id of a drawing in index.html, without "art-"
//   note        short remark under the gift
// The analysis is written in advance: nothing is sent to a real AI.

const HOT_TOY = "Teddy bear with a red ribbon";
const NICE_FROM = 50; // below this score a child is on the naughty side

const CHILDREN = [
  {
    name: "Eleni", age: 9, deeds: 96,
    difficulty: 12, life: "Quiet home, good lamp, library next door.",
    wish: "Unlimited Claude usage",
    gift: "Unlimited Claude usage", art: "ticket", note: "Granted in full",
    summary: "A model year. Eleni says please to people, to dogs and to me, and then waits for the answer.",
    didWell: [
      "Taught her grandmother to make video calls. Eleven lessons, no sighing.",
      "Owned up to a broken mug before anyone had missed the mug.",
    ],
    didNotDoWell: [
      "Reported being “nearly asleep” on 14 nights. She was reading.",
      "Corrected my spelling. She was right, but she enjoyed it.",
    ],
    verdict: "The request is unusual. So is the score. Bedtime still applies.",
  },
  {
    name: "Alex", age: 8, deeds: 89,
    difficulty: 30, life: "One little brother, always hungry.",
    wish: HOT_TOY,
    gift: HOT_TOY, art: "teddy", note: "The last one in stock",
    summary: "Alex entered the final review on 88, behind Sam. Then the elves reopened the biscuit case.",
    didWell: [
      "Shared the last biscuit with his little brother. Worth 6 points: 88 became 94.",
      "Looked after the class hamster and wrote it a daily report.",
    ],
    didNotDoWell: [
      "Kept the bigger half of the biscuit. The elves measured.",
      "Hid wet gloves under the sofa instead of drying them. Twice.",
    ],
    verdict: "One biscuit left, one bear left. Alex handled the first well, so he gets the second.",
  },
  {
    name: "Sam", age: 9, deeds: 89,
    difficulty: 18, life: "Only child. The remote control is always free.",
    wish: HOT_TOY,
    gift: "Wooden train set", art: "train", note: "Second choice",
    summary: "An excellent file. Sam was first in line for the bear until a late report about somebody else’s biscuit.",
    didWell: [
      "Cleared the snow from a neighbour’s path, then denied it.",
      "Let a younger child win at chess and made it look difficult.",
    ],
    didNotDoWell: [
      "Put an empty milk carton back in the fridge. Five times.",
      "Asked my elves for a recount.",
    ],
    verdict: "Two points behind Alex, and there was only one bear. The recount agreed.",
  },
  {
    name: "Jo", age: 10, deeds: 75,
    difficulty: 54, life: "Four siblings, one bathroom.",
    wish: HOT_TOY,
    gift: "Kite", art: "kite", note: "Second choice",
    summary: "Generous, punctual and completely unable to keep a secret.",
    didWell: [
      "Gave up the window seat on the school trip. Both ways.",
      "Lent out an umbrella and walked home wet and cheerful.",
    ],
    didNotDoWell: [
      "Gave away two surprise parties, one of them to the person it was for.",
      "Blamed the dog for the missing cheese. The dog was out.",
    ],
    verdict: "A kind year with a leak in it. Please do not tell Jo before the 25th.",
  },
  {
    name: "Max", age: 6, deeds: 70,
    difficulty: 36, life: "Two older sisters who know everything.",
    wish: HOT_TOY,
    gift: "Football", art: "football", note: "Second choice",
    summary: "Max means well, at very high speed.",
    didWell: [
      "Thanked the bus driver by name every morning.",
      "Tidied the whole bedroom without being asked.",
    ],
    didNotDoWell: [
      "Tidied it into the wardrobe, which has not closed since.",
      "Practised penalties in the hallway. The lamp was in goal.",
    ],
    verdict: "Solidly nice. The football is for outdoor use. The lamp has been informed.",
  },
  {
    name: "Maria", age: 7, deeds: 45,
    difficulty: 96, life: "Grows up in an Oikonomidis film. Everyone shouts, nobody passes the salt.",
    wish: "Drum kit",
    gift: "Tambourine", art: "tambourine", note: "The quietest drum we make",
    summary: "A generous performer. The performances begin at six in the morning.",
    didWell: [
      "Rescued 17 snails from the garden path after the rain.",
      "Sang to a crying baby on the bus until it stopped.",
    ],
    didNotDoWell: [
      "Moved the 17 snails into the bathroom, for their comfort.",
      "Played the saucepans every Sunday. There was an encore.",
    ],
    verdict: "On deeds alone she was below the line. Being good in that house counts double. She gets an instrument; the neighbours chose which one.",
  },
  {
    name: "Nikos", age: 8, deeds: 22,
    difficulty: 6, life: "Own room, own garden, three grandmothers who cook.",
    wish: "Hot Wheels",
    gift: "Coal", art: "coal", note: "One piece, gift wrapped",
    summary: "A gifted planner. Unfortunately, I have read the plans.",
    didWell: [
      "Gave up his seat on the tram to a lady with heavy shopping.",
      "Puts his toy cars away every night, sorted by colour.",
    ],
    didNotDoWell: [
      "Emptied the whole advent calendar on 1 December and refilled it with olives.",
      "Sent me three letters under three names, all in the same handwriting.",
    ],
    verdict: "The Hot Wheels are in stock, which makes this harder for both of us. Coal.",
  },
  {
    name: "Petros", age: 9, deeds: 7,
    difficulty: 24, life: "Lives above a bakery. Temptation starts at 5 a.m.",
    wish: "Megaphone",
    gift: "Socks", art: "sock", note: "One pair, very quiet",
    summary: "An ambitious year. Most of it has now been cleaned up.",
    didWell: [
      "Confessed to the slime at once, while still holding the bucket.",
      "Baked his sister a birthday cake.",
    ],
    didNotDoWell: [
      "Filled the bath with home-made slime and sold tickets.",
      "Ate the birthday cake the night before, to make sure it was safe.",
    ],
    verdict: "Coal was considered, but he would have sold it. We all start again in January.",
  },
];

const ranking = document.getElementById("ranking");
const analysis = document.getElementById("analysis");

const side = (child) => (child.score >= NICE_FROM ? "nice" : "naughty");
const drawing = (id) =>
  `<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><use href="#art-${id}" filter="url(#ink)"/></svg>`;
const wish = (child) => (child.wish === child.gift ? child.wish : `<s>${child.wish}</s>`);
// One span per word, so that CSS can write the text out word by word.
const written = (text) => text.split(" ").map((word) => `<span class="word">${word}</span>`).join(" ");
const deeds = (items) => `<ul>${items.map((item) => `<li>${written(item)}</li>`).join("")}</ul>`;

const lifeClass = (difficulty) =>
  difficulty < 25 ? "Easy" : difficulty < 50 ? "Medium" : difficulty < 75 ? "Hard" : "Extreme";

const children = CHILDREN.map((child) => {
  const boost = Math.round(child.difficulty / 6);
  return { ...child, boost, score: child.deeds + boost, lifeClass: lifeClass(child.difficulty) };
}).sort((a, b) => b.score - a.score);

children.forEach((child, index) => {
  const row = document.createElement("li");
  const isFirstNaughty = side(child) === "naughty" && children[index - 1]?.score >= NICE_FROM;
  row.className = side(child) + (isFirstNaughty ? " first-naughty" : "");
  row.innerHTML = `
    <button type="button" class="entry">
      <span class="rank">${index + 1}</span>
      <span class="name">${child.name}<small class="${child.lifeClass}">${child.lifeClass} life</small></span>
      <span class="wish">${wish(child)}</span>
      <svg class="arrow" viewBox="0 0 40 20" aria-hidden="true"><use href="#arrow"/></svg>
      ${drawing(child.art)}
      <span class="gift">${child.gift}</span>
      <span class="score">${child.score}<small>${side(child)}</small></span>
    </button>`;
  const button = row.firstElementChild;
  button.setAttribute(
    "aria-label",
    `Rank ${index + 1}, ${child.name}, score ${child.score}, ${side(child)}. Life difficulty: ${child.lifeClass}. Asked for: ${child.wish}. Gets: ${child.gift}.`
  );
  button.addEventListener("click", () => {
    ranking.querySelector("[aria-current]")?.removeAttribute("aria-current");
    button.setAttribute("aria-current", "true");
    showAnalysis(child, index + 1);
  });
  ranking.append(row);
});

function showAnalysis(child, rank) {
  analysis.innerHTML = `
    <button type="button" class="back">Back to the list</button>
    <header class="child ${side(child)}">
      <div>
        <h2>${child.name}</h2>
        <p>Age ${child.age}, number ${rank} of ${children.length}</p>
      </div>
      <p class="score">${child.score}<small>${side(child)}</small></p>
    </header>
    <section class="life">
      <div>
        <h3>Life difficulty</h3>
        <p class="class ${child.lifeClass}">${child.lifeClass}</p>
        <p>${child.difficulty} out of 100</p>
      </div>
      <div>
        <p>${child.life}</p>
        <p class="sum">Deeds ${child.deeds} + life difficulty ${child.boost} = ${child.score}</p>
      </div>
    </section>
    <h3 class="by">
      <svg class="icon" viewBox="0 0 40 40" aria-hidden="true"><use href="#star"/></svg>
      <span class="thinking" aria-hidden="true">Checking it twice…</span>
      <span class="done">Santa Claude’s analysis</span>
    </h3>
    <p class="summary">${written(child.summary)}</p>
    <div class="deeds">
      <section class="well">
        <h3><svg class="icon" viewBox="0 0 40 40" aria-hidden="true"><use href="#tick"/></svg>Did well</h3>
        ${deeds(child.didWell)}
      </section>
      <section class="not-well">
        <h3><svg class="icon" viewBox="0 0 40 40" aria-hidden="true"><use href="#cross"/></svg>Did not do well</h3>
        ${deeds(child.didNotDoWell)}
      </section>
    </div>
    <section class="panel verdict">
      <h3>Verdict</h3>
      <p>${written(child.verdict)}</p>
    </section>
    <section class="outcome">
      <div>
        <h3>Asked for</h3>
        <p class="wish">${wish(child)}</p>
      </div>
      <svg class="arrow" viewBox="0 0 40 20" aria-hidden="true"><use href="#arrow"/></svg>
      ${drawing(child.art)}
      <div>
        <h3>Gets</h3>
        <p class="gift">${child.gift}</p>
        <p>${child.note}</p>
      </div>
    </section>`;
  const words = analysis.querySelectorAll(".word");
  words.forEach((word, i) => word.style.setProperty("--at", i / words.length));

  // On a phone the analysis is below the list. On a large screen the button is
  // not displayed, so focusing it and scrolling to it do nothing.
  const back = analysis.querySelector(".back");
  back.addEventListener("click", () => {
    const row = ranking.querySelector("[aria-current]");
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "center" });
  });
  back.focus({ preventScroll: true });
  back.scrollIntoView();
}
