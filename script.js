const checkpoints = [
  { level: 1, hp: 1192, atk: 19, def: 54, crit: 0 },
  { level: 20, hp: 4113, atk: 66, def: 187, crit: 0 },
  { level: 30, hp: 5128, atk: 82, def: 233, crit: 0 },
  { level: 40, hp: 6880, atk: 110, def: 313, crit: 4.8 },
  { level: 50, hp: 8884, atk: 142, def: 404, crit: 9.6 },
  { level: 60, hp: 10656, atk: 170, def: 484, crit: 9.6 },
  { level: 70, hp: 12438, atk: 198, def: 565, crit: 14.4 },
  { level: 80, hp: 14231, atk: 227, def: 647, crit: 19.2 },
  { level: 90, hp: 15307, atk: 244, def: 696, crit: 19.2 },
];

const tiers = [
  { min: 1, max: 20, name: "小难梁", rank: "C", color: "#8eb6ca" },
  { min: 21, max: 40, name: "牢梁", rank: "B", color: "#66c5ef" },
  { min: 41, max: 50, name: "梁子", rank: "A", color: "#58e3ff" },
  { min: 51, max: 60, name: "梁圣", rank: "A+", color: "#54ffdc" },
  { min: 61, max: 70, name: "梁神", rank: "S", color: "#8ca0ff" },
  { min: 71, max: 80, name: "梁祖", rank: "S", color: "#bd83ff" },
  { min: 81, max: 90, name: "顶梁柱", rank: "S+", color: "#ffd56a" },
];

const dom = {
  slider: document.querySelector("#levelSlider"),
  level: document.querySelector("#levelValue"),
  name: document.querySelector("#characterName"),
  rank: document.querySelector("#rankLabel"),
  hp: document.querySelector("#statHp"),
  atk: document.querySelector("#statAtk"),
  def: document.querySelector("#statDef"),
  crit: document.querySelector("#statCrit"),
  xp: document.querySelector("#xpFill"),
  pulse: document.querySelector("#xpPulse"),
  tierRange: document.querySelector("#tierRange"),
  materialLevel: document.querySelector("#materialLevel"),
  matA: document.querySelector("#matA"),
  matB: document.querySelector("#matB"),
  matC: document.querySelector("#matC"),
  mora: document.querySelector("#moraValue"),
  button: document.querySelector("#ascendButton"),
};

const formatter = new Intl.NumberFormat("zh-CN");

function interpolate(level, key) {
  if (level <= 1) return checkpoints[0][key];
  if (level >= 90) return checkpoints.at(-1)[key];
  const upperIndex = checkpoints.findIndex(point => point.level >= level);
  const upper = checkpoints[upperIndex];
  const lower = checkpoints[upperIndex - 1];
  const ratio = (level - lower.level) / (upper.level - lower.level);
  return Math.round(lower[key] + (upper[key] - lower[key]) * ratio);
}

function critAt(level) {
  return [...checkpoints].reverse().find(point => level >= point.level)?.crit ?? 0;
}

function tierAt(level) {
  return tiers.find(tier => level >= tier.min && level <= tier.max) ?? tiers[0];
}

function updateMaterials(level) {
  const lower = [...checkpoints].reverse().find(point => point.level < level)?.level ?? 1;
  const upper = checkpoints.find(point => point.level >= level && point.level > 1)?.level ?? 90;
  dom.materialLevel.textContent = `等级：Lv.${lower} → Lv.${upper}`;
  dom.matA.textContent = `×${Math.max(1, Math.ceil(level * 6 / 90))}`;
  dom.matB.textContent = `×${Math.max(3, Math.ceil(level * 46 / 90))}`;
  dom.matC.textContent = `×${Math.max(12, Math.ceil(level * 168 / 90))}`;
  dom.mora.textContent = `×${formatter.format(Math.max(20_000, Math.ceil(level * 420_000 / 90 / 1000) * 1000))}`;
}

function update(level) {
  const value = Number(level);
  const tier = tierAt(value);
  const progress = ((value - 1) / 89) * 100;

  dom.level.textContent = value;
  dom.name.textContent = tier.name;
  dom.name.style.color = tier.color;
  dom.rank.textContent = tier.rank;
  dom.rank.style.color = tier.color;
  dom.hp.textContent = formatter.format(interpolate(value, "hp"));
  dom.atk.textContent = formatter.format(interpolate(value, "atk"));
  dom.def.textContent = formatter.format(interpolate(value, "def"));
  dom.crit.textContent = `${critAt(value).toFixed(1)}%`;
  dom.xp.style.width = `${progress}%`;
  dom.pulse.style.left = `${progress}%`;
  dom.slider.style.setProperty("--progress", `${progress}%`);
  dom.tierRange.textContent = `${tier.min}–${tier.max} · ${tier.name}`;
  updateMaterials(value);

  document.querySelectorAll(".profile-dot").forEach(dot => {
    const jumpTier = tierAt(Number(dot.dataset.jump));
    dot.classList.toggle("is-active", jumpTier.name === tier.name);
  });

  const maxed = value === 90;
  dom.button.querySelector("small").textContent = maxed ? "BREAKTHROUGH COMPLETE" : "ASCENSION PATH ACTIVE";
  dom.button.querySelector("b").textContent = maxed ? "已抵达顶层算力" : `距满级还差 ${90 - value} 级`;
  dom.button.querySelector("i").textContent = maxed ? "MAX" : `${Math.ceil(value / 10)}/9`;
}

dom.slider.addEventListener("input", event => update(event.target.value));

document.querySelectorAll(".profile-dot").forEach(dot => {
  dot.addEventListener("click", () => {
    dom.slider.value = dot.dataset.jump;
    update(dot.dataset.jump);
  });
});

dom.button.addEventListener("click", () => {
  dom.slider.value = 90;
  update(90);
  dom.button.animate(
    [
      { boxShadow: "0 0 0 rgba(103,232,255,0)" },
      { boxShadow: "0 0 45px rgba(103,232,255,.45)" },
      { boxShadow: "0 0 0 rgba(103,232,255,0)" },
    ],
    { duration: 650, easing: "ease-out" }
  );
});

update(dom.slider.value);
