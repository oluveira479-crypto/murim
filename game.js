const STORAGE_KEY = "pico_nevoa_celestial_save_v1";

function createInitialState() {
  return {
    realmLevel: 1,
    qi: 70,
    maxQi: 100,
    stones: 2,
    stability: 110,
    pity: 0,
    sect: "Seita Espada Celeste",
    affinity: "Vento e Madeira",
    talent: "Bom",
    lineage: "Brisa Ancestral",
    mission: null,
    missionProgress: 0,
    equipment: ["Espada Brisa Cortante"],
    logs: ["Jogo iniciado. Progresso salvo automaticamente."]
  };
}

let state = createInitialState();

function saveGame() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const now = new Date().toLocaleTimeString("pt-BR");
    document.getElementById("saveStatus").textContent = `Salvamento automático ativo (${now}).`;
  } catch (e) {
    document.getElementById("saveStatus").textContent = "Não foi possível salvar no localStorage.";
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state = { ...createInitialState(), ...parsed };
    if (!Array.isArray(state.equipment)) state.equipment = [];
    if (!Array.isArray(state.logs) || state.logs.length === 0) {
      state.logs = ["Progresso carregado do localStorage."];
    }
  } catch (e) {
    state = createInitialState();
  }
}

function resetGame() {
  localStorage.removeItem(STORAGE_KEY);
  state = createInitialState();
  state.logs = ["Jogo resetado para o estado inicial."];
  syncSelects();
  render();
  saveGame();
}

function syncSelects() {
  document.getElementById("sectSelect").value = state.sect;
  document.getElementById("affinitySelect").value = state.affinity;
  document.getElementById("talentSelect").value = state.talent;
  document.getElementById("lineageSelect").value = state.lineage;
}

function getMaxStability() {
  return state.lineage === "Brisa Ancestral" ? 110 : 100;
}

function log(msg) {
  state.logs.unshift(msg);
  if (state.logs.length > 60) state.logs.length = 60;
}

function renderLogs() {
  const box = document.getElementById("logBox");
  box.innerHTML = "";
  for (const entry of state.logs) {
    const p = document.createElement("p");
    p.textContent = entry;
    box.appendChild(p);
  }
}

function checkMissions() {
  if (!state.mission) return;
  if (state.mission === "Colheita na Névoa" && state.missionProgress >= 1) {
    state.stones += 12;
    state.qi = Math.min(state.maxQi, state.qi + 15);
    log("Missão concluída: Colheita na Névoa (+12 Pedras Espirituais, +15 de Qi).");
    state.mission = null;
    state.missionProgress = 0;
  } else if (state.mission === "Aço para a Bigorna" && state.stones >= 25) {
    state.stones += 10;
    log("Missão concluída: Aço para a Bigorna (+10 Pedras Espirituais).");
    state.mission = null;
    state.missionProgress = 0;
  } else if (state.mission === "Prova dos Meridianos" && state.qi >= 60 && state.stability >= 80) {
    state.stones += 20;
    state.stability = Math.min(getMaxStability(), state.stability + 10);
    log("Missão concluída: Prova dos Meridianos (+20 Pedras Espirituais, +10 Estabilidade).");
    state.mission = null;
    state.missionProgress = 0;
  }
}

function render() {
  const maxStab = getMaxStability();
  if (state.stability > maxStab) state.stability = maxStab;
  checkMissions();

  document.getElementById("statsPanel").innerHTML = `
    <div class="stat"><small>Reino</small><strong>Refinamento de Qi — Nv. ${state.realmLevel}</strong></div>
    <div class="stat"><small>Energia Espiritual (Qi)</small><strong>${state.qi} / ${state.maxQi}</strong></div>
    <div class="stat"><small>Pedras Espirituais</small><strong>${state.stones}</strong></div>
    <div class="stat"><small>Estabilidade</small><strong>${state.stability} / ${maxStab}</strong></div>
    <div class="stat"><small>Piedade (Pity)</small><strong>${state.pity} / 3</strong></div>
    <div class="stat"><small>Equipamentos</small><strong>${state.equipment.join(", ") || "Nenhum"}</strong></div>
  `;

  document.getElementById("missionInfo").textContent = state.mission
    ? `Missão ativa: ${state.mission} (progresso: ${state.missionProgress})`
    : "Nenhuma missão ativa no momento.";

  renderLogs();
  saveGame();
}

function setSect(v) { state.sect = v; log("Seita alterada para: " + v); render(); }
function setAffinity(v) { state.affinity = v; log("Afinidade alterada para: " + v); render(); }
function setTalent(v) { state.talent = v; log("Talento alterado para: " + v); render(); }
function setLineage(v) { state.lineage = v; log("Linhagem alterada para: " + v); render(); }

function cultivateCycle() {
  let gain = 20;
  if (state.lineage === "Brisa Ancestral" && state.affinity.includes("Vento")) gain += 5;
  if (state.talent === "Excepcional") gain = Math.round(gain * 1.2);
  if (state.affinity === "Dao Puro") gain = Math.round(gain * 1.1);
  if (state.sect === "Seita Abismo Sereno") gain = Math.round(gain * 1.15);

  state.qi = Math.min(state.maxQi, state.qi + gain);
  if (state.mission === "Colheita na Névoa") state.missionProgress += 1;
  log(`Sopro da Folha Verde concluído: +${gain} de Qi.`);
  render();
}

function tryBreakthrough() {
  if (state.qi >= 100 && state.stability >= 70) {
    state.realmLevel += 1;
    state.qi = 20;
    state.maxQi += 25;
    if (state.talent === "Excepcional") state.stability = Math.min(getMaxStability(), state.stability + 5);
    log(`Avanço bem-sucedido! Novo reino: Refinamento de Qi — Nível ${state.realmLevel}.`);
  } else {
    state.stability = Math.max(0, state.stability - 8);
    log("Falha ao avançar (exige 100 de Qi e Estabilidade >= 70). -8 de Estabilidade.");
  }
  render();
}

function exploreMist() {
  let stonesGain = 6;
  let qiGain = 8;
  if (state.equipment.includes("Espada Brisa Cortante")) qiGain = Math.round(qiGain * 1.15);
  if (state.affinity === "Escuridão Profunda") stonesGain += 4;
  state.stones += stonesGain;
  state.qi = Math.min(state.maxQi, state.qi + qiGain);
  if (state.mission === "Colheita na Névoa") state.missionProgress += 1;
  log(`Exploração na névoa: +${stonesGain} Pedras Espirituais e +${qiGain} de Qi.`);
  render();
}

function openChest(type, cost) {
  if (state.stones < cost) {
    log("Pedras Espirituais insuficientes para abrir este baú.");
    render();
    return;
  }
  state.stones -= cost;
  if (state.mission === "Aço para a Bigorna") state.missionProgress += 1;

  const badge = document.getElementById("rarityDisplay");
  const icon = document.getElementById("chestIcon");
  const resultEl = document.getElementById("chestResult");

  const tiers = ["Comum", "Raro", "Épico"];
  const maxTierIdx = state.pity >= 3 || type === "ancestral" ? 2 : type === "gold" ? 1 : Math.floor(Math.random() * 3);

  icon.textContent = "🧰";
  icon.classList.add("shake");
  resultEl.textContent = "Baú tremendo e subindo de raridade...";

  let step = 0;
  const timer = setInterval(() => {
    const tier = tiers[Math.min(step, maxTierIdx)];
    badge.textContent = `Raridade: ${tier}`;
    badge.className = `rarity-badge rarity-${tier}`;
    step++;
    if (step > maxTierIdx) {
      clearInterval(timer);
      icon.classList.remove("shake");
      icon.textContent = "🎁";

      const finalTier = tiers[maxTierIdx];
      if (finalTier === "Comum") {
        state.qi = Math.min(state.maxQi, state.qi + 12);
        state.pity += 1;
        resultEl.textContent = "Comum: +12 de Qi.";
      } else if (finalTier === "Raro") {
        state.stones += 12;
        state.qi = Math.min(state.maxQi, state.qi + 15);
        state.pity = 0;
        resultEl.textContent = "Raro: +12 Pedras Espirituais e +15 de Qi.";
      } else {
        state.stones += 20;
        state.qi = Math.min(state.maxQi, state.qi + 25);
        state.pity = 0;
        resultEl.textContent = "Épico: +20 Pedras Espirituais e +25 de Qi.";
      }
      log(`Baú aberto (${resultEl.textContent})`);
      render();
    }
  }, 350);
}

function forgeSword() {
  const metal = document.getElementById("metalSelect").value;
  const temp = document.getElementById("tempSelect").value;
  const finish = document.getElementById("finishSelect").value;
  const qiCost = Math.max(0, 10 - (state.talent === "Excepcional" ? 10 : state.talent === "Bom" ? 5 : 0));

  if (state.stones < 15 || state.qi < qiCost) {
    log("Recursos insuficientes para forjar espada (15 Pedras e Qi necessário).");
    render();
    return;
  }
  state.stones -= 15;
  state.qi -= qiCost;

  let swordName = "Espada Improvisada";
  if (metal === "Aço da Névoa" && temp === "Brasa Viva" && finish === "Corte de Ar") swordName = "Espada Brisa Cortante";
  else if (metal === "Aço da Névoa" && temp === "Chama Branda" && finish === "Martelo Cadenciado") swordName = "Lâmina Sereno-Vento";
  else if (metal === "Jade Bruta" && temp === "Brasa Viva" && finish === "Selo de Pulso") swordName = "Espada Espinho de Jade";

  if (!state.equipment.includes(swordName)) state.equipment.push(swordName);
  log(`Puzzle resolvido (${metal} + ${temp} + ${finish}): você forjou ${swordName}!`);
  render();
}

function forgeArmor() {
  if (state.stones < 15 || state.qi < 5) {
    log("Recursos insuficientes para forjar armadura.");
    render();
    return;
  }
  state.stones -= 15;
  state.qi -= 5;
  const armor = "Armadura Casca de Carvalho";
  if (!state.equipment.includes(armor)) state.equipment.push(armor);
  log(`Você forjou ${armor}!`);
  render();
}

function acceptMission(name) {
  state.mission = name;
  state.missionProgress = 0;
  log(`Missão aceita: ${name}.`);
  render();
}

function duel(enemy, stoneReward, qiReward, dmg) {
  let power = state.qi + (state.equipment.includes("Espada Brisa Cortante") ? 20 : 0);
  if (state.sect === "Seita Espada Celeste") power += 15;
  const enemyPower = enemy === "Guardião da Trilha" ? 95 : 65;

  if (power >= enemyPower) {
    state.stones += stoneReward;
    state.qi = Math.min(state.maxQi, state.qi + qiReward);
    log(`Vitória contra ${enemy}! +${stoneReward} Pedras Espirituais e +${qiReward} de Qi.`);
  } else {
    const loss = Math.max(4, dmg - (state.lineage === "Brisa Ancestral" ? 3 : 0));
    state.stability = Math.max(0, state.stability - loss);
    log(`Derrota para ${enemy}. -${loss} de Estabilidade.`);
  }
  render();
}

loadGame();
syncSelects();
render();