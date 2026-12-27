import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "./constants.js";
import { DAMAGE_GROUP_INFO, DAMAGE_TYPE_INFO, CARD_ICONS } from "./info.js";
import { CHARACTERS, CARDS, PASSIVES, STIGMATA, RELICS, ORBS, CHAR_AVATARS } from "./char/char.js";
import { ENEMIES, ENEMY_SKILLS, ENEMY_PASSIVES, ENEMY_AVATARS } from "./enemy.js";
import {
  recordBattleResult,
  getStoryBattleConfig,
  getAdventureBattleConfig,
} from "./progression.js";

// ==========================================
// CẤU HÌNH LUẬT ĐẤU & AVATAR CƠ BẢN
// ==========================================
export const BATTLE_CONFIG = {
  DEFAULT_AP: 10,
  DEF_CONSTANT: 500,
  WEAKNESS_MULTIPLIER: 1.2, // +20% sát thương đầu ra cuối cùng khi đánh trúng điểm yếu hệ
  ENEMY_STEP_MS: 850,
  ALLY_ANIM_MS: 750,
  DOT_ANIM_MS: 700,
};

const TIER_PRIORITY = {
  BOSS: 1,
  ELITE: 2,
  NORMAL: 3,
  BASIC: 3,
};

export const AVATARS = {
  ...CHAR_AVATARS,
  ...ENEMY_AVATARS,
  CARD_TYPES: CARD_ICONS,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ==========================================
// TẠO ĐỘI HÌNH QUÁI NGẪU NHIÊN THEO 4 MẪU
// ==========================================
function pickRandomFrom(list, count, allowDuplicate = true) {
  if (!list.length || count <= 0) return [];
  const result = [];
  const pool = [...list];
  for (let i = 0; i < count; i++) {
    if (!allowDuplicate && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(idx, 1)[0]);
    } else {
      result.push(list[Math.floor(Math.random() * list.length)]);
    }
  }
  return result;
}

export function generateRandomEnemyWave() {
  const allEnemies = Object.values(ENEMIES);
  const normals = allEnemies.filter((e) => e.tier === "NORMAL" || e.tier === "BASIC").map((e) => e.id);
  const elites = allEnemies.filter((e) => e.tier === "ELITE").map((e) => e.id);
  const bosses = allEnemies.filter((e) => e.tier === "BOSS").map((e) => e.id);

  const templates = [
    () => [
      ...pickRandomFrom(normals, 1),
      ...pickRandomFrom(bosses, 1, false),
      ...pickRandomFrom(normals, 2),
    ],
    () => [
      ...pickRandomFrom(elites, 1, false),
      ...pickRandomFrom(bosses, 1, false),
      ...pickRandomFrom(normals, 1),
    ],
    () => [
      ...pickRandomFrom(normals, 1),
      ...pickRandomFrom(elites, 2, false),
      ...pickRandomFrom(normals, 1),
    ],
    () => [...pickRandomFrom(bosses, 2, false)],
  ];

  const chosen = templates[Math.floor(Math.random() * templates.length)]();
  return chosen.filter((id) => ENEMIES[id]);
}

// ==========================================
// 1. KHỞI TẠO NHÂN VẬT & KẺ ĐỊCH VÀO TRẬN
// ==========================================
function buildAllyUnit(charId, instanceId) {
  const tpl = CHARACTERS[charId];
  const stats = {
    [STATS.HP]: 0,
    [STATS.ATK]: 0,
    [STATS.DEF]: 0,
    [STATS.CRIT_RATE]: 0,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 8,
    [STATS.DMG_DEALT]: 0,
    [STATS.DMG_REDUCTION]: 0,
    [STATS.DMG_TAKEN]: 0,
    [STATS.DMG_RES]: 0,
    [STATS.DEF_PEN]: 0,
    [STATS.RES_PEN]: 0,
    [STATS.ELEMENTAL_DMG]: 0,
    [STATS.REALITY_DMG]: 0,
    [STATS.HEAL_BONUS]: 0,
    [STATS.SHIELD_BONUS]: 0,
    ...tpl.baseStats,
  };

  const orb = tpl.orb ? ORBS[tpl.orb] : null;
  if (orb) {
    if (orb.baseStats) {
      for (const [k, v] of Object.entries(orb.baseStats)) {
        stats[k] = (stats[k] || 0) + v;
      }
    }
    if (orb.bonusStat && orb.bonusStat.condition?.role === tpl.role) {
      if (orb.bonusStat.op === OPS.PERCENT) {
        stats[orb.bonusStat.stat] = Math.round(
          (stats[orb.bonusStat.stat] || 0) * (1 + orb.bonusStat.value / 100),
        );
      } else {
        stats[orb.bonusStat.stat] =
          (stats[orb.bonusStat.stat] || 0) + orb.bonusStat.value;
      }
    }
  }

  const relic = tpl.relics ? RELICS[tpl.relics] : null;
  if (relic?.effects) {
    for (const ef of relic.effects) {
      if (ef.op === OPS.ADD) {
        stats[ef.stat] = (stats[ef.stat] || 0) + ef.value;
      } else if (ef.op === OPS.PERCENT) {
        stats[ef.stat] = Math.round(
          (stats[ef.stat] || 0) * (1 + ef.value / 100),
        );
      }
    }
  }

  const stigma = tpl.stigmata ? STIGMATA[tpl.stigmata] : null;
  if (stigma?.effects) {
    for (const ef of stigma.effects) {
      if (ef.trigger === TRIGGERS.ALWAYS && ef.target !== "ALL_ALLIES") {
        const cond = ef.condition || {};
        const matchGroup =
          !cond.damageGroup || cond.damageGroup === tpl.damageGroup;
        const matchType =
          !cond.damageType || cond.damageType === tpl.damageType;
        if (matchGroup && matchType && ef.op === OPS.ADD) {
          stats[ef.stat] = (stats[ef.stat] || 0) + ef.value;
        }
      }
    }
  }

  const passiveObj = tpl.passive ? PASSIVES[tpl.passive] : null;
  const triggeredEffects = [];
  if (passiveObj) triggeredEffects.push(...passiveObj.effects);
  if (stigma?.effects) {
    triggeredEffects.push(
      ...stigma.effects.filter((e) => e.trigger !== TRIGGERS.ALWAYS),
    );
  }
  if (orb?.effects) triggeredEffects.push(...orb.effects);

  return {
    instanceId,
    templateId: tpl.id,
    side: "ALLY",
    name: tpl.name,
    role: tpl.role,
    playstyle: tpl.playstyle,
    damageGroup: tpl.damageGroup,
    damageType: tpl.damageType,
    noCrit: Boolean(tpl.noCrit),
    avatar: AVATARS[tpl.id] || "🧙",
    passiveInfo: passiveObj
      ? {
          name: passiveObj.name,
          description: passiveObj.description,
          effects: passiveObj.effects || [],
        }
      : null,
    baseStats: stats,
    maxHp: stats[STATS.HP],
    currentHp: stats[STATS.HP],
    shield: 0,
    shields: [],
    moxie: 0,
    maxMoxie: stats[STATS.MAX_MOXIE] || 8,
    cards: tpl.cards || [],
    ultimate: tpl.ultimate || null,
    triggeredEffects,
    buffs: [],
    debuffs: [],
    usedOncePerRound: {},
    triggerCountsThisRound: {},
    damageLostThisRound: 0,
    moxieGainedThisRound: 0,
    matchStats: { damageDealt: 0, damageTaken: 0, healShield: 0 },
    isDead: false,
  };
}

function buildEnemyUnit(enemyId, instanceId, displayName, modifiers = {}) {
  const tpl = ENEMIES[enemyId];
  const stats = {
    [STATS.HP]: 1000,
    [STATS.ATK]: 100,
    [STATS.DEF]: 100,
    [STATS.CRIT_RATE]: 0,
    [STATS.CRIT_DMG]: 150,
    [STATS.DMG_DEALT]: 0,
    [STATS.DMG_REDUCTION]: 0,
    [STATS.DMG_TAKEN]: 0,
    [STATS.DMG_RES]: 0,
    [STATS.DEF_PEN]: 0,
    [STATS.RES_PEN]: 0,
    [STATS.MAX_MOXIE]: 0,
    ...tpl.baseStats,
  };

  if (modifiers.hpScale && modifiers.hpScale !== 1) {
    stats[STATS.HP] = Math.max(1, Math.round(stats[STATS.HP] * modifiers.hpScale));
  }
  if (modifiers.atkScale && modifiers.atkScale !== 1) {
    stats[STATS.ATK] = Math.max(1, Math.round(stats[STATS.ATK] * modifiers.atkScale));
  }

  const passiveObj = tpl.passive ? ENEMY_PASSIVES[tpl.passive] : null;
  const triggeredEffects = [];
  if (passiveObj?.effects) {
    for (const ef of passiveObj.effects) {
      if (ef.trigger === TRIGGERS.ALWAYS) {
        if (ef.op === OPS.ADD) {
          stats[ef.stat] = (stats[ef.stat] || 0) + ef.value;
        } else if (ef.op === OPS.PERCENT) {
          stats[ef.stat] = Math.round(
            (stats[ef.stat] || 0) * (1 + ef.value / 100),
          );
        }
      } else {
        triggeredEffects.push(ef);
      }
    }
  }

  return {
    instanceId,
    templateId: tpl.id,
    side: "ENEMY",
    tier: tpl.tier,
    name: displayName || tpl.name,
    damageGroup: tpl.damageGroup,
    damageType: tpl.damageType,
    weaknesses: tpl.weaknesses || [],
    avatar: AVATARS[tpl.id] || "👾",
    passiveInfo: passiveObj
      ? {
          name: passiveObj.name,
          description: passiveObj.description,
          effects: passiveObj.effects || [],
        }
      : null,
    baseStats: stats,
    maxHp: stats[STATS.HP],
    currentHp: stats[STATS.HP],
    shield: 0,
    shields: [],
    moxie: Math.min(
      stats[STATS.MAX_MOXIE] || 0,
      Math.max(0, Math.floor(modifiers.startMoxie || 0)),
    ),
    maxMoxie: stats[STATS.MAX_MOXIE] || 0,
    skills: tpl.skills || [],
    ultimate: tpl.ultimate || null,
    aiPattern: tpl.aiPattern || "RANDOM",
    aiStep: 0,
    triggeredEffects,
    buffs: [],
    debuffs: [],
    usedOncePerRound: {},
    triggerCountsThisRound: {},
    isDead: false,
  };
}

// ==========================================
// 2. TRẠNG THÁI TRẬN ĐẤU (BATTLE STATE)
// ==========================================
export const battleState = {
  round: 1,
  phase: "PLAYER_TURN",
  mode: "FREE",
  stage: 1,
  branchId: "CONTINUE",
  progressReward: null,
  teamAP: BATTLE_CONFIG.DEFAULT_AP,
  maxTeamAP: BATTLE_CONFIG.DEFAULT_AP,
  allies: [],
  enemies: [],
  selectedAllyIndex: 0,
  selectedTargetIndex: 0,
  logs: [],
  activeAction: null,
};

let onStateChangeCallback = null;
let actionSeq = 0;
let clearActionTimer = null;

function setActiveAction(action, autoClearMs = 0) {
  actionSeq += 1;
  const currentSeq = actionSeq;
  if (clearActionTimer) {
    clearTimeout(clearActionTimer);
    clearActionTimer = null;
  }
  battleState.activeAction = action ? { ...action, seq: currentSeq } : null;
  notifyUI();

  if (action && autoClearMs > 0) {
    clearActionTimer = setTimeout(() => {
      if (actionSeq === currentSeq) {
        battleState.activeAction = null;
        notifyUI();
      }
    }, autoClearMs);
  }
}

export function initBattle({
  allyIds = Object.keys(CHARACTERS).slice(0, 4),
  enemyIds = null,
  onChange,
  mode = "FREE",
  stage = 1,
  branchId = "CONTINUE",
  enemyHpScale = 1,
  enemyAtkScale = 1,
  enemyStartMoxie = {},
  healAlliesRatio = 0,
} = {}) {
  onStateChangeCallback = onChange || null;
  actionSeq += 1;
  if (clearActionTimer) clearTimeout(clearActionTimer);

  const finalEnemyIds =
    Array.isArray(enemyIds) && enemyIds.length > 0
      ? enemyIds
      : generateRandomEnemyWave();

  battleState.round = 1;
  battleState.phase = "PLAYER_TURN";
  battleState.mode = mode;
  battleState.stage = stage;
  battleState.branchId = branchId;
  battleState.progressReward = null;
  battleState.maxTeamAP = BATTLE_CONFIG.DEFAULT_AP;
  battleState.teamAP = BATTLE_CONFIG.DEFAULT_AP;
  battleState.allies = allyIds.map((id, i) => buildAllyUnit(id, `ally_${i}`));
  if (healAlliesRatio > 0) {
    for (const ally of battleState.allies) {
      ally.currentHp = Math.min(
        ally.maxHp,
        ally.currentHp + Math.round(ally.maxHp * healAlliesRatio),
      );
    }
  }
  battleState.enemies = finalEnemyIds.map((id, i) => {
    const baseName = ENEMIES[id].name;
    const countSame = finalEnemyIds.filter((e) => e === id).length;
    const label = countSame > 1 ? `${baseName} #${i + 1}` : baseName;
    const instanceId = `enemy_${i}`;
    return buildEnemyUnit(id, instanceId, label, {
      hpScale: enemyHpScale,
      atkScale: enemyAtkScale,
      startMoxie: enemyStartMoxie?.[instanceId] || 0,
    });
  });
  battleState.selectedAllyIndex = 0;
  battleState.selectedTargetIndex = 0;
  battleState.logs = [];
  battleState.activeAction = null;

  addLog(
    `⚔️ Trận đấu bắt đầu! Hiệp 1 — Lượt của bạn (AP: ${battleState.teamAP}/${battleState.maxTeamAP}).`,
  );

  for (const ally of battleState.allies) {
    const tpl = CHARACTERS[ally.templateId];
    const stigma = tpl.stigmata ? STIGMATA[tpl.stigmata] : null;
    for (const ef of stigma?.effects || []) {
      if (ef.trigger === TRIGGERS.ALWAYS && ef.target === "ALL_ALLIES") {
        const cond = ef.condition || {};
        const matchGroup =
          !cond.damageGroup || cond.damageGroup === tpl.damageGroup;
        const matchType =
          !cond.damageType || cond.damageType === tpl.damageType;
        if (matchGroup && matchType && ef.op === OPS.ADD) {
          for (const teammate of battleState.allies) {
            teammate.baseStats[ef.stat] =
              (teammate.baseStats[ef.stat] || 0) + ef.value;
          }
        }
      }
    }
  }

  for (const unit of [...battleState.allies, ...battleState.enemies]) {
    runTriggers(unit, TRIGGERS.BATTLE_START);
    runTriggers(unit, TRIGGERS.TURN_START);
  }

  notifyUI();
}

export function initStoryBattle(stageNumber, onChange) {
  const cfg = getStoryBattleConfig(stageNumber);
  if (!cfg) return false;
  initBattle({ ...cfg, onChange });
  return true;
}

export function initAdventureBattle(onChange) {
  const cfg = getAdventureBattleConfig();
  if (!cfg) return false;
  initBattle({ ...cfg, onChange });
  return true;
}

function notifyUI() {
  if (typeof onStateChangeCallback === "function") {
    onStateChangeCallback(battleState);
  }
}

function addLog(msg) {
  battleState.logs.unshift(`[Hiệp ${battleState.round}] ${msg}`);
  if (battleState.logs.length > 50) battleState.logs.pop();
}

// ==========================================
// 3. TÍNH CHỈ SỐ ĐỘNG, HỒI MÁU, KHIÊN & SÁT THƯƠNG
// ==========================================
export function isWeakTo(enemy, ally) {
  if (!enemy || !ally || enemy.side !== "ENEMY" || ally.side !== "ALLY") {
    return false;
  }
  return (
    Array.isArray(enemy.weaknesses) &&
    enemy.weaknesses.includes(ally.damageType)
  );
}

function getDotStacks(unit, dotId = null) {
  return (unit.debuffs || []).filter(
    (d) => d.type === EFFECT_TYPES.DOT && (!dotId || d.id === dotId),
  );
}

function gainMoxie(unit, amount, context = {}) {
  if (!unit || unit.isDead || amount <= 0 || unit.maxMoxie <= 0) return 0;
  const before = unit.moxie;
  unit.moxie = Math.min(unit.maxMoxie, unit.moxie + amount);
  const actual = unit.moxie - before;
  if (unit.side === "ALLY" && actual > 0) {
    unit.moxieGainedThisRound = (unit.moxieGainedThisRound || 0) + actual;
    const { pushPopup, passiveIds } = context;
    for (const ef of unit.triggeredEffects) {
      if (ef.trigger !== "ON_MOXIE_GAIN_THRESHOLD") continue;
      if (unit.moxieGainedThisRound < (ef.condition?.minMoxieInRound || 3)) continue;
      if (ef.oncePerRound && unit.usedOncePerRound[ef.id]) continue;
      if (ef.oncePerRound) unit.usedOncePerRound[ef.id] = true;
      if (ef.type === EFFECT_TYPES.STAT_UP) {
        addBuff(unit, ef);
        if (pushPopup) pushPopup(unit.instanceId, `✨ ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(unit.instanceId);
        addLog(`✨ ${unit.name} hồi >= ${ef.condition?.minMoxieInRound || 3} Moxie trong hiệp → kích hoạt [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp)!`);
      }
    }
  }
  return actual;
}

function triggerAllyBouncePassives(context = {}) {
  const { pushPopup, passiveIds } = context;
  for (const ally of battleState.allies) {
    if (ally.isDead) continue;
    for (const ef of ally.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_ANY_ALLY_BOUNCE")) continue;
      const recipients =
        ef.target === "ALL_ALLIES"
          ? battleState.allies.filter((a) => !a.isDead)
          : [ally];
      for (const r of recipients) {
        addBuff(r, ef);
        if (pushPopup) pushPopup(r.instanceId, `🏹 ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(r.instanceId);
      }
      addLog(`🏹 [${ef.name}] kích hoạt từ đòn Bounce → Toàn đội tăng +${ef.value}% ${ef.stat} (${ef.duration} hiệp)!`);
    }
  }
}

function triggerAnyDotAppliedPassives(caster, target, dotId, context = {}) {
  const { pushPopup, passiveIds } = context;
  for (const ally of battleState.allies) {
    if (ally.isDead) continue;
    for (const ef of ally.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_ANY_DOT_APPLIED")) continue;
      if (ef.type === EFFECT_TYPES.STAT_UP) {
        addBuff(ally, ef);
        if (pushPopup) pushPopup(ally.instanceId, `🔥 ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(ally.instanceId);
      }
    }
  }
}

function syncShieldTotal(unit) {
  unit.shields = unit.shields.filter((s) => s.amount > 0 && s.duration > 0);
  unit.shield = unit.shields.reduce((sum, s) => sum + s.amount, 0);
}

export function getEffectiveStat(unit, statKey) {
  let base = unit.baseStats[statKey] || 0;
  let addTotal = 0;
  let pctTotal = 0;

  for (const b of unit.buffs) {
    if (b.isSpecialStack) continue;
    if (b.type && b.type !== EFFECT_TYPES.STAT_UP) continue;
    const count = b.independentStacks ? b.stackTimers.length : b.stacks || 1;

    if (b.multiStats && b.multiStats[statKey] !== undefined) {
      if (b.op === OPS.PERCENT) pctTotal += b.multiStats[statKey] * count;
      else addTotal += b.multiStats[statKey] * count;
    }

    if (b.groupStatBonus && unit.damageGroup) {
      const gBonus = b.groupStatBonus[unit.damageGroup];
      if (gBonus && gBonus.stat === statKey) {
        if (gBonus.op === OPS.PERCENT) pctTotal += gBonus.value * count;
        else addTotal += gBonus.value * count;
      }
    }

    if (b.stat !== statKey) continue;
    if (b.op === OPS.ADD) addTotal += b.value * count;
    if (b.op === OPS.PERCENT) pctTotal += b.value * count;
  }

  for (const d of unit.debuffs) {
    if (d.type !== EFFECT_TYPES.STAT_DOWN || d.stat !== statKey) continue;
    const sign = statKey === STATS.DMG_TAKEN ? 1 : -1;
    if (d.op === OPS.ADD) addTotal += sign * d.value;
    if (d.op === OPS.PERCENT) pctTotal += sign * d.value;
  }

  if (unit.side === "ALLY" && unit.shield > 0) {
    for (const provider of battleState.allies) {
      if (provider.isDead) continue;
      for (const ef of provider.triggeredEffects) {
        if (!ef.condition?.allyHasShield || ef.stat !== statKey) continue;
        if (ef.op === OPS.ADD) addTotal += ef.value;
        if (ef.op === OPS.PERCENT) pctTotal += ef.value;
      }
    }
  }

  return Math.max(0, base * (1 + pctTotal / 100) + addTotal);
}

function applyHeal(healer, target, rawAmount) {
  if (target.isDead) return 0;
  const healBonus = healer ? getEffectiveStat(healer, STATS.HEAL_BONUS) : 0;
  const recvBonus = (target.buffs || []).reduce((sum, b) => sum + (b.healReceivedBonus || 0), 0);
  const finalHeal = Math.max(1, Math.round(rawAmount * (1 + (healBonus + recvBonus) / 100)));
  const before = target.currentHp;
  target.currentHp = Math.min(target.maxHp, target.currentHp + finalHeal);
  const actualHeal = target.currentHp - before;
  if (healer?.matchStats && actualHeal > 0) {
    healer.matchStats.healShield += actualHeal;
  }
  return actualHeal;
}

function applyShield(caster, target, rawAmount, effect = {}) {
  if (target.isDead) return 0;
  const shieldBonus = caster ? getEffectiveStat(caster, STATS.SHIELD_BONUS) : 0;
  const recvBonus = (target.buffs || []).reduce((sum, b) => sum + (b.shieldReceivedBonus || 0), 0);
  const finalShield = Math.max(
    1,
    Math.round(rawAmount * (1 + (shieldBonus + recvBonus) / 100)),
  );
  const duration = effect.duration || 2;
  const shieldId = effect.id || "shield_default";
  const shieldName = effect.name || "Khiên";
  const stackRule = target.triggeredEffects.find((e) => e.allowShieldStack);

  if (stackRule) {
    const cap = Math.round(
      getEffectiveStat(target, STATS.DEF) * (stackRule.shieldCapDefMult || 7.0),
    );
    const room = Math.max(0, cap - target.shield);
    const added = Math.min(finalShield, room);
    if (added > 0) {
      target.shields.push({
        id: `${shieldId}_${Date.now()}_${Math.random()}`,
        name: shieldName,
        amount: added,
        duration,
      });
      syncShieldTotal(target);
    }
    if (caster?.matchStats && added > 0) {
      caster.matchStats.healShield += added;
    }
    return added;
  }

  const existing = target.shields.find((s) => s.id === shieldId);
  if (existing) {
    existing.amount = Math.max(existing.amount, finalShield);
    existing.duration = Math.max(existing.duration, duration);
  } else {
    target.shields.push({
      id: shieldId,
      name: shieldName,
      amount: finalShield,
      duration,
    });
  }
  syncShieldTotal(target);
  if (caster?.matchStats && finalShield > 0) {
    caster.matchStats.healShield += finalShield;
  }
  return finalShield;
}

function getSpecialStackCount(unit, stackId) {
  const b = unit.buffs.find((x) => x.id === stackId);
  if (!b) return 0;
  return b.independentStacks ? b.stackTimers.length : b.stacks || 1;
}

function normalizeDamageMultiplier(multiplier) {
  return multiplier > 20 ? multiplier / 100 : multiplier;
}

function calculateDamage(
  attacker,
  defender,
  card,
  customMultiplier = null,
  options = {},
) {
  const isDotDamage = Boolean(options.isDotDamage || card?.isDotDamage);
  const disableCrit = Boolean(
    attacker.noCrit || card?.noCrit || options.noCrit || isDotDamage,
  );

  const atk =
    options.overrideAtk !== undefined
      ? options.overrideAtk
      : getEffectiveStat(attacker, STATS.ATK);
  const def = getEffectiveStat(defender, STATS.DEF);
  const res = getEffectiveStat(defender, STATS.DMG_RES);
  const dmgReduction = getEffectiveStat(defender, STATS.DMG_REDUCTION);
  const dmgTaken = getEffectiveStat(defender, STATS.DMG_TAKEN);
  const defPen = getEffectiveStat(attacker, STATS.DEF_PEN);
  const resPen = getEffectiveStat(attacker, STATS.RES_PEN);

  let critRate = getEffectiveStat(attacker, STATS.CRIT_RATE);
  let critDmg = getEffectiveStat(attacker, STATS.CRIT_DMG);
  let dmgBonus = getEffectiveStat(attacker, STATS.DMG_DEALT);

  const groupKey = DAMAGE_GROUP_INFO[attacker.damageGroup]?.statKey;
  const typeKey = DAMAGE_TYPE_INFO[attacker.damageType]?.statKey;
  if (groupKey) dmgBonus += getEffectiveStat(attacker, groupKey);
  if (typeKey) dmgBonus += getEffectiveStat(attacker, typeKey);

  for (const d of defender.debuffs) {
    if (
      d.ownerBonusStat &&
      d.sourceInstanceId &&
      d.sourceInstanceId === attacker.instanceId
    ) {
      if (d.ownerBonusStat === STATS.DMG_DEALT)
        dmgBonus += d.ownerBonusValue || 0;
      if (d.ownerBonusStat === STATS.CRIT_RATE)
        critRate += d.ownerBonusValue || 0;
      if (d.ownerBonusStat === STATS.CRIT_DMG)
        critDmg += d.ownerBonusValue || 0;
    }
    if (d.bounceBonusStat && options.isBounce) {
      if (d.bounceBonusStat === STATS.DMG_DEALT)
        dmgBonus += d.bounceBonusValue || 0;
      if (d.bounceBonusStat === STATS.CRIT_RATE)
        critRate += d.bounceBonusValue || 0;
      if (d.bounceBonusStat === STATS.CRIT_DMG)
        critDmg += d.bounceBonusValue || 0;
    }
  }

  const dotStackBestBonus = {};
  for (const ef of attacker.triggeredEffects) {
    if (ef.trigger !== TRIGGERS.ON_CALC_DAMAGE) continue;
    const cond = ef.condition || {};
    if (cond.onCrit) continue;
    if (cond.onBounce && !options.isBounce) continue;
    if (cond.isDotDamage && !isDotDamage) continue;
    if (cond.cardType && card?.type !== cond.cardType) continue;
    if (
      cond.targetMinDebuffs &&
      defender.debuffs.length < cond.targetMinDebuffs
    )
      continue;
    if (cond.selfMinBuffs && attacker.buffs.length < cond.selfMinBuffs)
      continue;
    if (
      cond.selfMinStack &&
      getSpecialStackCount(attacker, cond.selfMinStack.id) <
        cond.selfMinStack.count
    )
      continue;

    if (cond.targetMinDotStacks) {
      const stacksCount = getDotStacks(defender, cond.targetMinDotStacks.dotId).length;
      if (stacksCount < cond.targetMinDotStacks.count) continue;
      const tierKey = `${cond.targetMinDotStacks.dotId}:${ef.stat}`;
      if (
        dotStackBestBonus[tierKey] === undefined ||
        ef.value > dotStackBestBonus[tierKey].value
      ) {
        dotStackBestBonus[tierKey] = { stat: ef.stat, value: ef.value };
      }
      continue;
    }

    if (ef.stat === STATS.CRIT_RATE) critRate += ef.value;
    if (ef.stat === STATS.CRIT_DMG) critDmg += ef.value;
    if (ef.stat === STATS.DMG_DEALT) dmgBonus += ef.value;
  }

  for (const best of Object.values(dotStackBestBonus)) {
    if (best.stat === STATS.CRIT_RATE) critRate += best.value;
    if (best.stat === STATS.CRIT_DMG) critDmg += best.value;
    if (best.stat === STATS.DMG_DEALT) dmgBonus += best.value;
  }

  if (attacker.side === "ALLY") {
    for (const provider of battleState.allies) {
      if (provider.isDead) continue;
      for (const ef of provider.triggeredEffects) {
        const reqBuff = ef.condition?.allyHasBuff;
        if (!reqBuff || !attacker.buffs.some((b) => b.id === reqBuff)) continue;

        if (ef.stat === STATS.CRIT_DMG) critDmg += ef.value;
        if (ef.stat === STATS.CRIT_RATE) critRate += ef.value;
        if (ef.stat === STATS.DMG_DEALT) dmgBonus += ef.value;
      }
    }
  }

  const mult = normalizeDamageMultiplier(
    customMultiplier !== null ? customMultiplier : card?.multiplier || 1.0,
  );

  const isCrit = disableCrit ? false : Math.random() * 100 < critRate;

  if (isCrit) {
    for (const ef of attacker.triggeredEffects) {
      if (ef.trigger !== TRIGGERS.ON_CALC_DAMAGE) continue;
      const cond = ef.condition || {};
      if (!cond.onCrit) continue;
      if (cond.cardType && card?.type !== cond.cardType) continue;

      if (ef.stat === STATS.CRIT_DMG) critDmg += ef.value;
      if (ef.stat === STATS.DMG_DEALT) dmgBonus += ef.value;
    }
  }

  const critMult = isCrit ? critDmg / 100 : 1;

  const rawDmg = atk * mult * (1 + dmgBonus / 100) * critMult;

  const effectiveDef = def * Math.max(0, 1 - defPen / 100);
  const defMult =
    BATTLE_CONFIG.DEF_CONSTANT / (BATTLE_CONFIG.DEF_CONSTANT + effectiveDef);

  const effectiveRes = res - resPen;
  const resMult = Math.max(0, 1 - effectiveRes / 100);

  const redMult = Math.max(0.1, 1 - dmgReduction / 100);
  const takenMult = 1 + dmgTaken / 100;

  const isWeakness = isWeakTo(defender, attacker);
  const weaknessMult = isWeakness ? BATTLE_CONFIG.WEAKNESS_MULTIPLIER : 1;

  return {
    damage: Math.max(
      1,
      Math.round(
        rawDmg * defMult * resMult * redMult * takenMult * weaknessMult,
      ),
    ),
    isCrit,
    isWeakness,
  };
}

function applyDamage(defender, amount) {
  let remaining = amount;
  let absorbedTotal = 0;
  if (defender.shields.length > 0) {
    defender.shields.sort((a, b) => a.duration - b.duration);
    for (const s of defender.shields) {
      if (remaining <= 0) break;
      const absorbed = Math.min(s.amount, remaining);
      s.amount -= absorbed;
      remaining -= absorbed;
      absorbedTotal += absorbed;
    }
    syncShieldTotal(defender);
  }
  const hpBefore = defender.currentHp;
  defender.currentHp = Math.max(0, defender.currentHp - remaining);
  const hpLost = hpBefore - defender.currentHp;
  const totalTanked = absorbedTotal + hpLost;
  if (defender.side === "ALLY") {
    defender.damageLostThisRound =
      (defender.damageLostThisRound || 0) + totalTanked;
    if (defender.matchStats) {
      defender.matchStats.damageTaken += totalTanked;
    }
  }
  if (defender.currentHp <= 0 && !defender.isDead) {
    defender.isDead = true;
    defender.buffs = [];
    defender.debuffs = [];
    defender.shields = [];
    defender.shield = 0;
    addLog(`💀 ${defender.name} đã bị hạ gục!`);

    if (
      defender.side === "ALLY" &&
      battleState.allies[battleState.selectedAllyIndex]?.isDead
    ) {
      const nextAlive = battleState.allies.findIndex((a) => !a.isDead);
      if (nextAlive !== -1) battleState.selectedAllyIndex = nextAlive;
    }
  }
}

// ==========================================
// 4. BUFF / DEBUFF, STACK ĐẶC BIỆT & TRIGGER NỘI TẠI
// ==========================================
function addBuff(unit, effect, extra = {}) {
  const existing = unit.buffs.find((b) => b.id === effect.id);
  if (effect.isTaunt && unit.side === "ALLY") {
    for (const ally of battleState.allies) {
      if (ally !== unit) {
        ally.buffs = ally.buffs.filter((b) => !b.isTaunt);
      }
    }
  }
  if (effect.independentStacks) {
    if (existing) {
      if (existing.stackTimers.length < (effect.maxStacks || 5)) {
        existing.stackTimers.push(effect.duration);
      } else {
        existing.stackTimers.sort((a, b) => a - b);
        existing.stackTimers[0] = effect.duration;
      }
    } else {
      unit.buffs.push({
        id: effect.id,
        name: effect.name,
        type: effect.type || EFFECT_TYPES.STAT_UP,
        stat: effect.stat,
        value: effect.value,
        op: effect.op,
        independentStacks: true,
        maxStacks: effect.maxStacks || 5,
        stackTimers: [effect.duration],
      });
    }
    return;
  }

  const addAmount = extra.addStacks || 1;
  if (existing) {
    if (!existing.isSpecialStack) {
      existing.duration = Math.max(existing.duration, effect.duration);
    }
    if (
      !existing.isSpecialStack &&
      !effect.maxStacks &&
      effect.value !== undefined &&
      effect.op === existing.op &&
      effect.stat === existing.stat
    ) {
      existing.value = Math.max(existing.value || 0, effect.value);
    }
    if (effect.maxStacks) {
      existing.stacks = Math.min(
        effect.maxStacks,
        (existing.stacks || 1) + addAmount,
      );
    }
    const { addStacks, ...restExtra } = extra;
    Object.assign(existing, restExtra);
  } else {
    const { addStacks, ...restExtra } = extra;
    unit.buffs.push({
      id: effect.id,
      name: effect.name,
      type: effect.type || EFFECT_TYPES.STAT_UP,
      trigger: effect.trigger || null,
      stat: effect.stat,
      value: effect.value,
      op: effect.op,
      multiplier: effect.multiplier,
      scaleStat: effect.scaleStat,
      duration: effect.noExpiry ? 99 : effect.duration || 99,
      noExpiry: Boolean(effect.noExpiry),
      blocksControl: Boolean(effect.blocksControl),
      healReceivedBonus: effect.healReceivedBonus || 0,
      shieldReceivedBonus: effect.shieldReceivedBonus || 0,
      multiStats: effect.multiStats ? { ...effect.multiStats } : null,
      groupStatBonus: effect.groupStatBonus || null,
      isTaunt: Boolean(effect.isTaunt),
      isSpecialStack: Boolean(effect.isSpecialStack),
      stacks: Math.min(effect.maxStacks || 1, addAmount),
      maxStacks: effect.maxStacks || 1,
      ...restExtra,
    });
  }
}

function gainSpecialStack(unit, stackId, amount = 1, pushPopup, passiveIds) {
  if (!unit || unit.isDead || amount <= 0) return 0;
  const tpl = unit.triggeredEffects.find((e) => e.id === stackId) || {
    id: stackId,
    name:
      stackId === "fire_fury"
        ? "Hỏa Nộ"
        : stackId === "bullseyed"
          ? "Bách Phát Bách Trúng"
          : stackId,
    type: EFFECT_TYPES.STAT_UP,
    isSpecialStack: true,
    maxStacks: stackId === "bullseyed" ? 2 : 10,
    duration: 99,
  };
  const before = getSpecialStackCount(unit, stackId);
  addBuff(unit, tpl, { addStacks: amount });
  const after = getSpecialStackCount(unit, stackId);
  const gained = after - before;
  if (gained > 0) {
    if (pushPopup)
      pushPopup(unit.instanceId, `🔥 +${gained} ${tpl.name}`, "passive");
    if (passiveIds) passiveIds.add(unit.instanceId);
    addLog(
      `🔥 ${unit.name} nhận +${gained} tầng [${tpl.name}] (${after}/${tpl.maxStacks}).`,
    );
  }
  return gained;
}

function addDebuff(
  target,
  effect,
  sourceAtk,
  sourceInstanceId = null,
  context = {},
) {
  if (effect.type === EFFECT_TYPES.CONTROL) {
    const blockerIdx = target.buffs.findIndex((b) => b.blocksControl);
    if (blockerIdx !== -1) {
      const [blocker] = target.buffs.splice(blockerIdx, 1);
      return { blocked: true, blocker };
    }
  }

  if (effect.type === EFFECT_TYPES.DOT) {
    const dotId = effect.dotId || effect.id || "dot_default";
    const maxCap = effect.maxStacksPerTarget || (dotId === "burn" ? 25 : 99);
    const stacksToApply = effect.stacksToApply || 1;
    let addedCount = 0;

    for (let i = 0; i < stacksToApply; i++) {
      const currentStacks = getDotStacks(target, dotId);
      if (currentStacks.length >= maxCap) break;
      target.debuffs.push({
        id: dotId,
        name: effect.name || "Thiêu đốt",
        type: EFFECT_TYPES.DOT,
        multiplier: effect.multiplier || 25,
        sourceAtk: sourceAtk || 0,
        sourceInstanceId,
        duration: effect.duration || 2,
      });
      addedCount += 1;
    }

    if (addedCount > 0) {
      const caster = battleState.allies.find(
        (a) => a.instanceId === sourceInstanceId,
      );
      triggerAnyDotAppliedPassives(caster, target, dotId, context);
    }
    return { addedCount };
  }

  const existing = target.debuffs.find((d) => d.id === effect.id);
  if (existing) {
    existing.duration = Math.max(existing.duration, effect.duration);
    if (sourceAtk) existing.sourceAtk = sourceAtk;
    if (sourceInstanceId) existing.sourceInstanceId = sourceInstanceId;
  } else {
    target.debuffs.push({
      id: effect.id,
      name: effect.name,
      type: effect.type,
      stat: effect.stat,
      value: effect.value,
      op: effect.op,
      multiplier: effect.multiplier,
      ownerBonusStat: effect.ownerBonusStat || null,
      ownerBonusValue: effect.ownerBonusValue || 0,
      bounceBonusStat: effect.bounceBonusStat || null,
      bounceBonusValue: effect.bounceBonusValue || 0,
      sourceAtk: sourceAtk || 0,
      sourceInstanceId,
      duration: effect.duration,
    });
  }
}

function checkTeamBuffPassives(context = {}) {
  const { pushPopup, passiveIds } = context;
  for (const provider of battleState.allies) {
    if (provider.isDead) continue;
    for (const ef of provider.triggeredEffects) {
      if (ef.target !== "QUALIFIED_ALLIES" || !ef.condition?.allyMinBuffs)
        continue;

      const minBuffs = ef.condition.allyMinBuffs;
      for (const ally of battleState.allies) {
        if (ally.isDead) continue;
        const distinctBuffCount = ally.buffs.filter(
          (b) => b.id !== ef.id && !b.isSpecialStack,
        ).length;
        if (distinctBuffCount >= minBuffs) {
          const hadAlready = ally.buffs.some((b) => b.id === ef.id);
          addBuff(ally, ef);
          if (!hadAlready) {
            if (pushPopup)
              pushPopup(ally.instanceId, `❄️ ${ef.name}`, "passive");
            if (passiveIds) passiveIds.add(ally.instanceId);
            addLog(
              `❄️ ${ally.name} kích hoạt [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp).`,
            );
          }
        }
      }
    }
  }
}

function triggerAllyCritPassives(context = {}) {
  const { pushPopup, passiveIds } = context;
  for (const ally of battleState.allies) {
    if (ally.isDead) continue;
    for (const ef of ally.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_ALLY_CRIT")) continue;
      if (ef.isSpecialStack) {
        gainSpecialStack(ally, ef.id, 1, pushPopup, passiveIds);
      }
    }
  }
}

function triggerOtherAllyUltPassives(caster, context = {}) {
  const { pushPopup, passiveIds, affectedIds } = context;
  let followUpCrit = false;

  for (const ally of battleState.allies) {
    if (ally.isDead || ally === caster) continue;

    for (const ef of ally.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_OTHER_ALLY_ULTIMATE")) continue;

      const maxPerRound = ef.maxTriggersPerRound || (ef.oncePerRound ? 1 : 99);
      const usedCount = ally.triggerCountsThisRound[ef.id] || 0;
      if (usedCount >= maxPerRound) continue;

      if (ef.type === EFFECT_TYPES.REGEN && ef.stat === STATS.MOXIE) {
        ally.triggerCountsThisRound[ef.id] = usedCount + 1;
        gainMoxie(ally, ef.value, { pushPopup, passiveIds });
        if (pushPopup)
          pushPopup(ally.instanceId, `🔋 +${ef.value} Moxie`, "passive");
        if (passiveIds) passiveIds.add(ally.instanceId);
        addLog(`🔋 ${ally.name} hồi +${ef.value} Moxie từ [${ef.name}].`);
      }

      if (ef.type === EFFECT_TYPES.STAT_UP && !ef.followUpBounceMultiplier) {
        ally.triggerCountsThisRound[ef.id] = usedCount + 1;
        addBuff(ally, ef);
        if (pushPopup) pushPopup(ally.instanceId, `🌪️ ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(ally.instanceId);
        addLog(
          `🌪️ ${ally.name} kích hoạt [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp)!`,
        );
      }

      if (ef.followUpBounceMultiplier) {
        ally.triggerCountsThisRound[ef.id] = usedCount + 1;
        addBuff(ally, ef);
        if (pushPopup) pushPopup(ally.instanceId, `🌪️ ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(ally.instanceId);
        addLog(
          `🌪️ ${ally.name} kích hoạt [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp)!`,
        );

        const currentAlive = battleState.enemies.filter((e) => !e.isDead);
        if (currentAlive.length > 0) {
          const randTarget =
            currentAlive[Math.floor(Math.random() * currentAlive.length)];
          if (affectedIds) affectedIds.add(randTarget.instanceId);
          const { damage, isCrit, isWeakness } = calculateDamage(
            ally,
            randTarget,
            null,
            ef.followUpBounceMultiplier,
            { isBounce: true },
          );
          if (isCrit) followUpCrit = true;
          applyDamage(randTarget, damage);
          if (ally.matchStats) ally.matchStats.damageDealt += damage;
          if (pushPopup) {
            pushPopup(
              randTarget.instanceId,
              `🌪️${isWeakness ? "⬆️" : ""}-${damage}${isCrit ? " 💥" : ""}`,
              "dmg",
            );
          }
          addLog(
            `   ↳ 🌪️ Đòn theo sau [${ef.name}] (Bounce) trúng ${randTarget.name}: ${damage} ST${isCrit ? " 💥CRIT" : ""}${isWeakness ? " ⬆️KHẮC HỆ" : ""}.`,
          );
          if (!randTarget.isDead) {
            runTriggers(randTarget, TRIGGERS.ON_HIT, { pushPopup, passiveIds });
          }
          triggerAllyBouncePassives({ pushPopup, passiveIds });
        }
      }
    }
  }

  return followUpCrit;
}

function triggerAllyControlledPassives(context = {}) {
  const { pushPopup, passiveIds } = context;
  for (const ally of battleState.allies) {
    if (ally.isDead) continue;
    for (const ef of ally.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_ALLY_CONTROLLED")) continue;

      if (ef.oncePerRound) {
        if (ally.usedOncePerRound[ef.id]) continue;
        ally.usedOncePerRound[ef.id] = true;
      }

      if (ef.type === EFFECT_TYPES.REGEN && ef.stat === STATS.MOXIE && ally.maxMoxie > 0) {
        gainMoxie(ally, ef.value, { pushPopup, passiveIds });
        if (pushPopup) pushPopup(ally.instanceId, `🔋 +${ef.value} Moxie`, "passive");
        if (passiveIds) passiveIds.add(ally.instanceId);
        addLog(`🔋 ${ally.name} hồi +${ef.value} Moxie từ [${ef.name}] (đồng minh bị khống chế).`);
      }
    }
  }
}

function triggerBeforeAllyUltPassives(caster, context = {}) {
  const { pushPopup, passiveIds } = context;
  if (!caster || caster.isDead) return;

  for (const provider of battleState.allies) {
    if (provider.isDead) continue;
    for (const ef of provider.triggeredEffects) {
      const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
      if (!triggers.includes("ON_ANY_ALLY_ULT_BEFORE")) continue;

      const cond = ef.condition || {};
      if (cond.casterHasBuff && !caster.buffs.some((b) => b.id === cond.casterHasBuff)) {
        continue;
      }
      if (cond.casterMatch) {
        const matchType = cond.casterMatch.damageTypes?.includes(caster.damageType);
        const matchRole = cond.casterMatch.roles?.includes(caster.role);
        if (!matchType && !matchRole) continue;
      }

      if (ef.type === EFFECT_TYPES.STAT_UP) {
        addBuff(caster, ef);
        if (pushPopup) pushPopup(caster.instanceId, `🪽 ${ef.name}`, "passive");
        if (passiveIds) passiveIds.add(caster.instanceId);
        addLog(
          `🪽 ${caster.name} kích hoạt [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp) trước khi tung Ultimate!`,
        );
      }
    }
  }
}

function runTriggers(unit, triggerName, context = {}) {
  if (unit.isDead) return;
  const { pushPopup, passiveIds } = context;

  for (const ef of unit.triggeredEffects) {
    const triggers = Array.isArray(ef.trigger) ? ef.trigger : [ef.trigger];
    if (!triggers.includes(triggerName)) continue;
    if (ef.id === "passive_crit_dmg_up" || ef.condition?.allyHasBuff || ef.condition?.allyHasShield || ef.condition?.teamHasShield) continue;
    if (ef.target === "QUALIFIED_ALLIES") continue;
    if (ef.damageLostPerStack) continue;
    if (ef.isSpecialStack) continue;
    if (triggerName === TRIGGERS.ON_CALC_DAMAGE) continue;

    const cond = ef.condition || {};
    if (cond.isUlt && !context.isUlt) continue;
    if (cond.cardType && context.card?.type !== cond.cardType) continue;
    if (cond.cardTarget && context.card?.target !== cond.cardTarget) continue;
    if (
      cond.notControlled &&
      unit.debuffs.some((d) => d.type === EFFECT_TYPES.CONTROL)
    )
      continue;
    if (cond.selfHasBuff && !unit.buffs.some((b) => b.id === cond.selfHasBuff))
      continue;
    if (
      cond.minConsumedStacks !== undefined &&
      (context.consumedStacks || 0) < cond.minConsumedStacks
    )
      continue;
    if (cond.debuffId) {
      if (
        triggerName === TRIGGERS.ON_APPLY_DEBUFF &&
        context.debuffId !== cond.debuffId
      )
        continue;
      if (
        triggerName === TRIGGERS.ON_ATTACK &&
        !context.target?.debuffs.some((d) => d.id === cond.debuffId)
      )
        continue;
    }

    if (ef.maxTriggersPerRound) {
      const used = unit.triggerCountsThisRound[ef.id] || 0;
      if (used >= ef.maxTriggersPerRound) continue;
      unit.triggerCountsThisRound[ef.id] = used + 1;
    } else if (ef.oncePerRound || ef.id === "passive_regen_hp") {
      if (unit.usedOncePerRound[ef.id]) continue;
      unit.usedOncePerRound[ef.id] = true;
    }

    if (ef.type === EFFECT_TYPES.DOT && context.primaryTarget && !context.primaryTarget.isDead) {
      addDebuff(
        context.primaryTarget,
        ef,
        getEffectiveStat(unit, STATS.ATK),
        unit.instanceId,
        { pushPopup, passiveIds },
      );
      if (pushPopup) pushPopup(context.primaryTarget.instanceId, `🔥 +${ef.stacksToApply || 1} ${ef.name}`, "debuff");
      if (passiveIds) passiveIds.add(unit.instanceId);
      addLog(`🔥 [${ef.name}] gắn thêm ${ef.stacksToApply || 1} tầng Thiêu đốt lên ${context.primaryTarget.name}.`);
      continue;
    }

    let recipients = [unit];
    if (ef.target === "ALL_ALLIES") {
      recipients = battleState.allies.filter((a) => !a.isDead);
    } else if (ef.target === "LOWEST_HP_ALLY") {
      const aliveAllies = battleState.allies.filter((a) => !a.isDead);
      const lowest = [...aliveAllies].sort(
        (a, b) => a.currentHp / a.maxHp - b.currentHp / b.maxHp,
      )[0];
      recipients = lowest ? [lowest] : [];
    }

    let precomputedEf = ef;
    if (
      ef.type === EFFECT_TYPES.STAT_UP &&
      ef.scaleCasterStat &&
      ef.scaleMultiplier
    ) {
      const scaledVal = Math.round(
        getEffectiveStat(unit, ef.scaleCasterStat) * ef.scaleMultiplier,
      );
      precomputedEf = { ...ef, value: scaledVal };
    }

    for (const targetUnit of recipients) {
      if (ef.type === EFFECT_TYPES.STAT_UP) {
        const finalEf = precomputedEf;
        addBuff(targetUnit, finalEf);
        if (pushPopup)
          pushPopup(targetUnit.instanceId, `✨ ${finalEf.name}`, "passive");
        if (passiveIds) passiveIds.add(targetUnit.instanceId);
        addLog(
          `✨ ${targetUnit.name} nhận [${finalEf.name}]${finalEf.stat && finalEf.value !== undefined ? ` (+${finalEf.value}${finalEf.op === OPS.PERCENT ? "%" : ""} ${finalEf.stat})` : ""}!`,
        );
      } else if (ef.type === EFFECT_TYPES.REGEN && ef.stat === STATS.MOXIE) {
        if (targetUnit.maxMoxie > 0) {
          gainMoxie(targetUnit, ef.value, { pushPopup, passiveIds });
          if (pushPopup)
            pushPopup(targetUnit.instanceId, `🔋 +${ef.value} Moxie`, "passive");
          if (passiveIds) passiveIds.add(targetUnit.instanceId);
          addLog(`🔋 ${targetUnit.name} hồi +${ef.value} Moxie từ [${ef.name}].`);
        }
      } else if (ef.type === EFFECT_TYPES.REGEN && ef.stat === STATS.HP) {
        const raw =
          ef.op === OPS.PERCENT
            ? targetUnit.maxHp * (ef.value / 100)
            : ef.value;
        const healed = applyHeal(unit, targetUnit, raw);
        if (healed > 0) {
          if (pushPopup)
            pushPopup(targetUnit.instanceId, `💚 +${healed} HP`, "heal");
          if (passiveIds) passiveIds.add(targetUnit.instanceId);
          addLog(
            `💚 ${targetUnit.name} kích hoạt [${ef.name}], hồi +${healed} HP.`,
          );
        }
      } else if (ef.type === EFFECT_TYPES.HEAL) {
        const baseVal = getEffectiveStat(unit, ef.scaleStat || STATS.HP);
        const raw = baseVal * (ef.multiplier || 0.1);
        const healed = applyHeal(unit, targetUnit, raw);
        if (healed > 0) {
          if (pushPopup)
            pushPopup(targetUnit.instanceId, `🌿 +${healed} HP`, "heal");
          if (passiveIds) passiveIds.add(targetUnit.instanceId);
          addLog(
            `🌿 ${targetUnit.name} kích hoạt [${ef.name}], tự hồi +${healed} HP.`,
          );
        }
      }
    }
  }
}

// ==========================================
// 5. LƯỢT NGƯỜI CHƠI (CHỌN NHÂN VẬT & DÙNG THẺ BÀI)
// ==========================================
export function selectAlly(allyIndex) {
  if (battleState.allies[allyIndex] && !battleState.allies[allyIndex].isDead) {
    battleState.selectedAllyIndex = allyIndex;
    notifyUI();
  }
}

export function cycleAlly(direction) {
  const len = battleState.allies.length;
  if (len <= 1) return;
  for (let step = 1; step <= len; step++) {
    const nextIdx =
      (battleState.selectedAllyIndex + direction * step + len) % len;
    if (!battleState.allies[nextIdx].isDead) {
      battleState.selectedAllyIndex = nextIdx;
      notifyUI();
      return;
    }
  }
}

export function selectTarget(enemyIndex) {
  if (
    battleState.enemies[enemyIndex] &&
    !battleState.enemies[enemyIndex].isDead
  ) {
    battleState.selectedTargetIndex = enemyIndex;
    notifyUI();
  }
}

export function canUseCard(ally, cardId) {
  if (battleState.phase !== "PLAYER_TURN" || !ally || ally.isDead) return false;
  if (ally.debuffs.some((d) => d.type === EFFECT_TYPES.CONTROL)) return false;
  const card = CARDS[cardId];
  if (!card) return false;
  if (card.costType === STATS.AP) {
    if (card.freeApWithStack && getSpecialStackCount(ally, card.freeApWithStack) > 0) {
      return true;
    }
    return battleState.teamAP >= card.cost;
  }
  if (card.costType === STATS.MOXIE) return ally.moxie >= card.cost;
  return false;
}

export function getCardAvatar(card) {
  if (card.costType === STATS.MOXIE) return AVATARS.CARD_TYPES.Ultimate;
  return AVATARS.CARD_TYPES[card.type] || "🃏";
}

function isSupportCard(card) {
  return (
    card.type === "Buff" ||
    card.type === "Defense" ||
    card.target === "SELF" ||
    card.target === "ALL_ALLIES"
  );
}

function applyCardEffectsToTarget(ally, t, card, pushPopup, passiveIds) {
  for (const ef of card.effects || []) {
    if (t.side === "ALLY" && !t.isDead) {
      if (ef.type === EFFECT_TYPES.CLEANSE) {
        const count = ef.count || 1;
        const removed = [];
        for (let i = 0; i < count && t.debuffs.length > 0; i++) {
          let pickIdx = -1;
          if (ef.prioritizeControl) {
            pickIdx = t.debuffs.findIndex((d) => d.type === EFFECT_TYPES.CONTROL);
          }
          if (pickIdx === -1) {
            pickIdx = Math.floor(Math.random() * t.debuffs.length);
          }
          removed.push(...t.debuffs.splice(pickIdx, 1));
        }
        if (removed.length > 0) {
          pushPopup(t.instanceId, `🫧 Xóa ${removed.length} Debuff`, "buff");
          addLog(
            `   ↳ 🫧 ${t.name} xóa debuff [${removed.map((d) => d.name).join(", ")}].`,
          );
        }
      } else if (ef.type === EFFECT_TYPES.STAT_UP) {
        if (ef.targetCondition) {
          const matchType = ef.targetCondition.damageTypes?.includes(t.damageType);
          const matchRole = ef.targetCondition.roles?.includes(t.role);
          if (!matchType && !matchRole) continue;
        }
        addBuff(t, ef);
        pushPopup(t.instanceId, `✨ ${ef.name}`, "buff");
        addLog(
          `   ↳ ${t.name} nhận buff [${ef.name}]${ef.stat ? ` (+${ef.value}% ${ef.stat})` : ""} trong ${ef.duration} hiệp.`,
        );
      } else if (ef.type === EFFECT_TYPES.HEAL) {
        if (ef.trigger === TRIGGERS.TURN_END) {
          const sourceStatVal = getEffectiveStat(
            ally,
            ef.scaleStat || STATS.HP,
          );
          addBuff(t, ef, {
            sourceStatVal,
            healerInstanceId: ally.instanceId,
          });
          pushPopup(t.instanceId, `🌸 ${ef.name}`, "heal");
          addLog(
            `   ↳ 🌸 ${t.name} nhận [${ef.name}] (${ef.duration} hiệp, hồi máu cuối hiệp & +30% Crit DMG).`,
          );
        } else {
          const baseVal = getEffectiveStat(ally, ef.scaleStat || STATS.HP);
          const rawHeal = baseVal * (ef.multiplier || 0.2);
          const healed = applyHeal(ally, t, rawHeal);
          pushPopup(t.instanceId, `+${healed} HP`, "heal");
          addLog(`   ↳ 💚 Hồi +${healed} HP cho ${t.name}.`);
        }
      } else if (ef.type === EFFECT_TYPES.SHIELD) {
        const baseVal = getEffectiveStat(ally, ef.scaleStat || STATS.DEF);
        const rawShield = baseVal * (ef.multiplier || 1.0);
        const shieldVal = applyShield(ally, t, rawShield, ef);
        pushPopup(t.instanceId, `🛡️ +${shieldVal}`, "shield");
        addLog(
          `   ↳ 🛡️ Tạo Khiên +${shieldVal} cho ${t.name} (${ef.duration || 2} hiệp).`,
        );
      }
    } else if (
      (ef.type === EFFECT_TYPES.DOT ||
        ef.type === EFFECT_TYPES.STAT_DOWN ||
        ef.type === EFFECT_TYPES.CONTROL) &&
      t.side === "ENEMY" &&
      !t.isDead
    ) {
      const res = addDebuff(
        t,
        ef,
        getEffectiveStat(ally, STATS.ATK),
        ally.instanceId,
        { pushPopup, passiveIds },
      );
      if (ef.type === EFFECT_TYPES.DOT) {
        const added = res?.addedCount || 0;
        if (added > 0) {
          pushPopup(t.instanceId, `🔥 +${added} ${ef.name}`, "debuff");
          addLog(`   ↳ 🔥 Gắn +${added} tầng [${ef.name}] lên ${t.name} (${ef.duration} hiệp).`);
        }
      } else {
        const icon = ef.type === EFFECT_TYPES.CONTROL ? "❄️" : "🌀";
        pushPopup(t.instanceId, `${icon} ${ef.name}`, "debuff");
        addLog(
          `   ↳ Gắn debuff [${ef.name}] lên ${t.name} (${ef.duration} hiệp).`,
        );
        runTriggers(ally, TRIGGERS.ON_APPLY_DEBUFF, {
          debuffId: ef.id,
          target: t,
          pushPopup,
          passiveIds,
        });
      }
    }
  }
}

export function playPlayerCard(allyIndex, cardId) {
  const ally = battleState.allies[allyIndex];
  const card = CARDS[cardId];
  if (!ally || !card || !canUseCard(ally, cardId)) return;

  let targetIdx = battleState.selectedTargetIndex;
  if (
    !battleState.enemies[targetIdx] ||
    battleState.enemies[targetIdx].isDead
  ) {
    targetIdx = battleState.enemies.findIndex((e) => !e.isDead);
    battleState.selectedTargetIndex = targetIdx;
  }
  if (!isSupportCard(card) && targetIdx === -1) return;

  const isUlt = card.costType === STATS.MOXIE;
  let usedFreeApStack = false;
  if (isUlt) {
    ally.moxie -= card.cost;
  } else if (
    card.freeApWithStack &&
    getSpecialStackCount(ally, card.freeApWithStack) > 0
  ) {
    usedFreeApStack = true;
    const stackBuff = ally.buffs.find((b) => b.id === card.freeApWithStack);
    if (stackBuff) {
      stackBuff.stacks = (stackBuff.stacks || 1) - 1;
      if (stackBuff.stacks <= 0) {
        ally.buffs = ally.buffs.filter((b) => b.id !== card.freeApWithStack);
      }
    }
  } else {
    battleState.teamAP -= card.cost;
  }

  const aliveEnemies = battleState.enemies.filter((e) => !e.isDead);
  const aliveAllies = battleState.allies.filter((a) => !a.isDead);
  let targets = [];

  if (card.target === "SELF") {
    targets = [ally];
  } else if (card.target === "ALL_ALLIES") {
    targets = aliveAllies;
  } else if (card.target === "SINGLE") {
    if (isSupportCard(card)) {
      const lowestHpAlly = [...aliveAllies].sort(
        (a, b) => a.currentHp / a.maxHp - b.currentHp / b.maxHp,
      )[0];
      targets = lowestHpAlly ? [lowestHpAlly] : [ally];
    } else {
      targets = [battleState.enemies[targetIdx]];
    }
  } else if (card.target === "MASS") {
    const primary = battleState.enemies[targetIdx];
    if (card.targetCount === 3) {
      const left = battleState.enemies[targetIdx - 1];
      const right = battleState.enemies[targetIdx + 1];
      targets = [left, primary, right].filter((e) => e && !e.isDead);
    } else {
      const count = card.targetCount || aliveEnemies.length;
      targets = [primary, ...aliveEnemies.filter((e) => e !== primary)].slice(
        0,
        count,
      );
    }
  }

  addLog(
    `🃏 ${ally.name} dùng [${card.name}]${isUlt ? " (ULTIMATE)" : usedFreeApStack ? " (Miễn AP • Bách Phát Bách Trúng)" : ` (-${card.cost} AP)`}.`,
  );

  const affectedIds = new Set();
  const passiveIds = new Set();
  const popups = {};
  const pushPopup = (unitId, text, kind) => {
    if (!popups[unitId]) popups[unitId] = [];
    popups[unitId].push({ text, kind });
  };

  let anyCritThisCard = false;
  let anyBounceThisCard = false;
  let consumedStacks = 0;

  if (!isUlt) {
    gainMoxie(ally, card.cost, { pushPopup, passiveIds });
  }
  if (usedFreeApStack) {
    runTriggers(ally, "ON_CONSUME_SPECIAL_STACK", {
      stackId: card.freeApWithStack,
      pushPopup,
      passiveIds,
    });
  }

  if (isUlt) {
    triggerBeforeAllyUltPassives(ally, { pushPopup, passiveIds });
  }

  const primaryEnemyTarget =
    battleState.enemies[targetIdx] && !battleState.enemies[targetIdx].isDead
      ? battleState.enemies[targetIdx]
      : battleState.enemies.find((e) => !e.isDead);

  runTriggers(ally, TRIGGERS.ON_ACTION, {
    card,
    isUlt,
    primaryTarget: primaryEnemyTarget,
    pushPopup,
    passiveIds,
  });

  if (card.gainStack) {
    gainSpecialStack(
      ally,
      card.gainStack.id,
      card.gainStack.amount,
      pushPopup,
      passiveIds,
    );
  }

  for (const t of targets) {
    affectedIds.add(t.instanceId);

    if (card.applyEffectsBeforeDamage) {
      applyCardEffectsToTarget(ally, t, card, pushPopup, passiveIds);
    }

    if (card.multiplier && t.side === "ENEMY" && !t.isDead) {
      runTriggers(ally, TRIGGERS.ON_ATTACK, {
        target: t,
        pushPopup,
        passiveIds,
      });

      const { damage, isCrit, isWeakness } = calculateDamage(ally, t, card, null, {
        isBounce: Boolean(card.isBounceAttack),
      });
      if (card.isBounceAttack) anyBounceThisCard = true;
      if (isCrit) {
        anyCritThisCard = true;
        if (card.onCritGainStack) {
          gainSpecialStack(
            ally,
            card.onCritGainStack.id,
            card.onCritGainStack.amount,
            pushPopup,
            passiveIds,
          );
        }
      }
      applyDamage(t, damage);
      if (ally.matchStats) ally.matchStats.damageDealt += damage;
      pushPopup(
        t.instanceId,
        `${isWeakness ? "⬆️" : ""}-${damage}${isCrit ? " 💥" : ""}`,
        "dmg",
      );
      addLog(
        `   ↳ Gây ${damage} sát thương${isCrit ? " 💥CRIT" : ""}${isWeakness ? " ⬆️KHẮC HỆ" : ""} lên ${t.name}.`,
      );

      if (!t.isDead) runTriggers(t, TRIGGERS.ON_HIT, { pushPopup, passiveIds });
    }

    if (card.perTargetDotMultiplier && t.side === "ENEMY" && !t.isDead) {
      const { dotId, multiplierPerStack, maxStacksCounted = 25 } =
        card.perTargetDotMultiplier;
      const stacks = Math.min(maxStacksCounted, getDotStacks(t, dotId).length);
      if (stacks > 0) {
        const totalMult = stacks * multiplierPerStack;
        const { damage, isWeakness } = calculateDamage(ally, t, card, totalMult, {
          isDotDamage: true,
          noCrit: true,
        });
        applyDamage(t, damage);
        if (ally.matchStats) ally.matchStats.damageDealt += damage;
        pushPopup(
          t.instanceId,
          `🔥${isWeakness ? "⬆️" : ""}-${damage}`,
          "dot",
        );
        addLog(
          `   ↳ 🔥 [${card.name}] tính ${stacks} tầng Thiêu đốt trên ${t.name} (${totalMult}% ATK) → ${damage} ST DOT${isWeakness ? " ⬆️KHẮC HỆ" : ""}.`,
        );
      }
    }

    if (card.detonateDot && t.side === "ENEMY" && !t.isDead) {
      const { dotId, bonusMultiplier = 0, reduceDurationBy = 1 } =
        card.detonateDot;
      const matchingDots = getDotStacks(t, dotId);
      if (matchingDots.length > 0) {
        const def = getEffectiveStat(t, STATS.DEF);
        const res = getEffectiveStat(t, STATS.DMG_RES);
        const defMult =
          BATTLE_CONFIG.DEF_CONSTANT / (BATTLE_CONFIG.DEF_CONSTANT + def);
        const resMult = Math.max(0, 1 - res / 100);

        let totalDetonateDmg = 0;
        for (const d of matchingDots) {
          const baseMult = normalizeDamageMultiplier(d.multiplier || 25);
          const extraMult = normalizeDamageMultiplier(bonusMultiplier);
          const atkForDot = d.sourceAtk || getEffectiveStat(ally, STATS.ATK);
          totalDetonateDmg += Math.max(
            1,
            Math.round(
              atkForDot * (baseMult + extraMult) * defMult * resMult,
            ),
          );
          d.duration -= reduceDurationBy;
        }

        t.debuffs = t.debuffs.filter(
          (d) =>
            !(
              d.type === EFFECT_TYPES.DOT &&
              d.id === dotId &&
              d.duration <= 0
            ),
        );
        applyDamage(t, totalDetonateDmg);
        if (ally.matchStats) ally.matchStats.damageDealt += totalDetonateDmg;
        pushPopup(t.instanceId, `💥🔥-${totalDetonateDmg}`, "dot");
        addLog(
          `   ↳ 💥🔥 Kích nổ ${matchingDots.length} tầng Thiêu đốt trên ${t.name} → ${totalDetonateDmg} ST DOT (giảm ${reduceDurationBy} hiệp).`,
        );
      }
    }

    if (!card.applyEffectsBeforeDamage) {
      applyCardEffectsToTarget(ally, t, card, pushPopup, passiveIds);
    }
  }

  if (card.consumeStackBonusDamage) {
    const { stackId, multiplierPerStack } = card.consumeStackBonusDamage;
    const stacks = getSpecialStackCount(ally, stackId);
    if (stacks > 0) {
      consumedStacks = stacks;
      ally.buffs = ally.buffs.filter((b) => b.id !== stackId);
      const bonusTarget =
        battleState.enemies[targetIdx] && !battleState.enemies[targetIdx].isDead
          ? battleState.enemies[targetIdx]
          : battleState.enemies.find((e) => !e.isDead);

      if (bonusTarget) {
        affectedIds.add(bonusTarget.instanceId);
        const totalMult = stacks * multiplierPerStack;
        const { damage, isCrit, isWeakness } = calculateDamage(
          ally,
          bonusTarget,
          card,
          totalMult,
        );
        if (isCrit) anyCritThisCard = true;
        applyDamage(bonusTarget, damage);
        if (ally.matchStats) ally.matchStats.damageDealt += damage;
        pushPopup(
          bonusTarget.instanceId,
          `🔥${isWeakness ? "⬆️" : ""}-${damage}${isCrit ? " 💥" : ""}`,
          "dmg",
        );
        addLog(
          `   ↳ 🔥 Tiêu hao ${stacks} tầng Hỏa Nộ (${Math.round(normalizeDamageMultiplier(totalMult) * 100)}% ATK) → Gây ${damage} ST${isCrit ? " 💥CRIT" : ""}${isWeakness ? " ⬆️KHẮC HỆ" : ""} lên ${bonusTarget.name}!`,
        );
        if (!bonusTarget.isDead) {
          runTriggers(bonusTarget, TRIGGERS.ON_HIT, { pushPopup, passiveIds });
        }
      }
    }
  }

  for (const ef of card.effects || []) {
    if (ef.type === EFFECT_TYPES.BOUNCE_DAMAGE) {
      for (let i = 0; i < ef.count; i++) {
        const currentAlive = battleState.enemies.filter((e) => !e.isDead);
        if (currentAlive.length === 0) break;
        const randTarget =
          currentAlive[Math.floor(Math.random() * currentAlive.length)];
        affectedIds.add(randTarget.instanceId);
        anyBounceThisCard = true;
        const { damage, isCrit, isWeakness } = calculateDamage(
          ally,
          randTarget,
          card,
          ef.multiplier,
          { isBounce: true },
        );
        if (isCrit) anyCritThisCard = true;
        applyDamage(randTarget, damage);
        if (ally.matchStats) ally.matchStats.damageDealt += damage;
        pushPopup(
          randTarget.instanceId,
          `${ally.avatar}${isWeakness ? "⬆️" : ""}-${damage}${isCrit ? "💥" : ""}`,
          "dmg",
        );
        addLog(
          `   ↳ ${ally.avatar} [${ef.name}] nảy trúng ${randTarget.name}: ${damage} ST${isCrit ? " 💥CRIT" : ""}${isWeakness ? " ⬆️KHẮC HỆ" : ""}.`,
        );
        if (!randTarget.isDead)
          runTriggers(randTarget, TRIGGERS.ON_HIT, { pushPopup, passiveIds });
      }
    }
  }

  if (isUlt) {
    runTriggers(ally, TRIGGERS.AFTER_ULTIMATE, {
      card,
      isUlt,
      consumedStacks,
      pushPopup,
      passiveIds,
    });

    const followUpCrit = triggerOtherAllyUltPassives(ally, {
      pushPopup,
      passiveIds,
      affectedIds,
    });
    if (followUpCrit) anyCritThisCard = true;
  }

  if (anyBounceThisCard) {
    triggerAllyBouncePassives({ pushPopup, passiveIds });
  }

  if (anyCritThisCard) {
    triggerAllyCritPassives({ pushPopup, passiveIds });
  }

  checkTeamBuffPassives({ pushPopup, passiveIds });

  if (battleState.enemies[battleState.selectedTargetIndex]?.isDead) {
    const nextAlive = battleState.enemies.findIndex((e) => !e.isDead);
    if (nextAlive !== -1) battleState.selectedTargetIndex = nextAlive;
  }

  const targetLabel =
    card.target === "ALL_ALLIES"
      ? "toàn đội"
      : card.target === "SELF"
        ? "bản thân"
        : targets.map((t) => t.name).join(", ");

  checkBattleEnd();
  setActiveAction(
    {
      side: "ALLY",
      casterId: ally.instanceId,
      targetIds: [...affectedIds],
      passiveIds: [...passiveIds],
      actionType: isSupportCard(card) ? "SUPPORT" : "OFFENSE",
      bannerText: `${ally.avatar} ${ally.name} dùng [${card.name}] lên ${targetLabel}!`,
      popups,
    },
    BATTLE_CONFIG.ALLY_ANIM_MS,
  );
}

// ==========================================
// 6. KẾT THÚC LƯỢT NGƯỜI CHƠI -> LƯỢT ĐỊCH -> CUỐI HIỆP (DOT / HOT / SHIELD)
// ==========================================
export function endPlayerTurn() {
  if (battleState.phase !== "PLAYER_TURN") return;
  battleState.phase = "ENEMY_TURN";
  setActiveAction(null);
  addLog(
    `--- Kết thúc lượt của bạn. Kẻ địch hành động (Boss → Elite → Thường)! ---`,
  );
  notifyUI();

  runEnemyTurn();
}

function chooseEnemySkill(enemy) {
  if (enemy.ultimate && enemy.maxMoxie > 0 && enemy.moxie >= enemy.maxMoxie) {
    enemy.moxie = 0;
    return ENEMY_SKILLS[enemy.ultimate];
  }

  let skillId;
  if (enemy.aiPattern === "SEQUENCE") {
    skillId = enemy.skills[enemy.aiStep % enemy.skills.length];
    enemy.aiStep++;
  } else {
    skillId = enemy.skills[Math.floor(Math.random() * enemy.skills.length)];
  }

  if (enemy.maxMoxie > 0) {
    enemy.moxie = Math.min(enemy.maxMoxie, enemy.moxie + 1);
  }
  return ENEMY_SKILLS[skillId];
}

async function runEnemyTurn() {
  await sleep(350);

  const orderedEnemies = battleState.enemies
    .filter((e) => !e.isDead)
    .sort(
      (a, b) => (TIER_PRIORITY[a.tier] || 99) - (TIER_PRIORITY[b.tier] || 99),
    );

  for (const enemy of orderedEnemies) {
    if (enemy.isDead) continue;
    const aliveAllies = battleState.allies.filter((a) => !a.isDead);
    if (aliveAllies.length === 0) break;

    const controlDebuff = enemy.debuffs.find(
      (d) => d.type === EFFECT_TYPES.CONTROL,
    );
    if (controlDebuff) {
      if (enemy.maxMoxie > 0) {
        enemy.moxie = Math.min(enemy.maxMoxie, enemy.moxie + 1);
      }
      addLog(
        `❄️ [${enemy.tier}] ${enemy.name} bị [${controlDebuff.name}], không thể hành động${enemy.maxMoxie > 0 ? " (vẫn nhận +1 Moxie)" : ""}!`,
      );
      setActiveAction({
        side: "ENEMY",
        casterId: null,
        targetIds: [enemy.instanceId],
        passiveIds: [],
        actionType: "OFFENSE",
        bannerText: `❄️ ${enemy.name} bị [${controlDebuff.name}], mất lượt hành động!`,
        popups: {
          [enemy.instanceId]: [
            { text: `❄️ ${controlDebuff.name}!`, kind: "debuff" },
          ],
        },
      });
      await sleep(BATTLE_CONFIG.ENEMY_STEP_MS);
      continue;
    }

    const skill = chooseEnemySkill(enemy);
    if (!skill) continue;

    const isUlt = skill.costType === STATS.MOXIE;
    addLog(
      `👹 [${enemy.tier}] ${enemy.name} dùng [${skill.name}]${isUlt ? " (ULTIMATE!)" : ""}.`,
    );

    const affectedIds = new Set();
    const passiveIds = new Set();
    const popups = {};
    const pushPopup = (unitId, text, kind) => {
      if (!popups[unitId]) popups[unitId] = [];
      popups[unitId].push({ text, kind });
    };

    let targetLabel = "";
    let actionType = "OFFENSE";

    if (skill.target === "SELF") {
      actionType = "SUPPORT";
      affectedIds.add(enemy.instanceId);
      targetLabel = "bản thân";
      for (const ef of skill.effects || []) {
        if (ef.type === EFFECT_TYPES.SHIELD) {
          const rawShield = getEffectiveStat(enemy, STATS.DEF) * ef.multiplier;
          const shieldVal = applyShield(enemy, enemy, rawShield, ef);
          pushPopup(enemy.instanceId, `🛡️ +${shieldVal}`, "shield");
          addLog(
            `   ↳ ${enemy.name} tạo Khiên +${shieldVal} (${ef.duration || 2} hiệp).`,
          );
        } else if (ef.type === EFFECT_TYPES.STAT_UP) {
          addBuff(enemy, ef);
          pushPopup(enemy.instanceId, `✨ ${ef.name}`, "buff");
          addLog(
            `   ↳ ${enemy.name} nhận buff [${ef.name}] (+${ef.value}% ${ef.stat}, ${ef.duration} hiệp).`,
          );
        }
      }
    } else {
      const taunter = aliveAllies.find((a) => a.buffs.some((b) => b.isTaunt));
      const targets =
        skill.target === "MASS"
          ? aliveAllies
          : [
              taunter ||
                aliveAllies[Math.floor(Math.random() * aliveAllies.length)],
            ];
      targetLabel =
        skill.target === "MASS"
          ? "toàn đội"
          : targets.map((t) => t.name).join(", ");

      for (const ally of targets) {
        affectedIds.add(ally.instanceId);
        if (skill.multiplier) {
          const { damage, isCrit } = calculateDamage(enemy, ally, skill);
          applyDamage(ally, damage);
          pushPopup(ally.instanceId, `-${damage}${isCrit ? " 💥" : ""}`, "dmg");
          addLog(
            `   ↳ Gây ${damage} sát thương${isCrit ? " 💥CRIT" : ""} lên ${ally.name}.`,
          );

          if (!ally.isDead) {
            runTriggers(ally, TRIGGERS.ON_HIT, { pushPopup, passiveIds });
          }
        }

        for (const ef of skill.effects || []) {
          if (
            (ef.type === EFFECT_TYPES.DOT ||
              ef.type === EFFECT_TYPES.STAT_DOWN ||
              ef.type === EFFECT_TYPES.CONTROL) &&
            !ally.isDead
          ) {
            const resDebuff = addDebuff(ally, ef, getEffectiveStat(enemy, STATS.ATK));
            if (resDebuff?.blocked) {
              pushPopup(ally.instanceId, `🛡️ Kháng [${ef.name}]`, "passive");
              passiveIds.add(ally.instanceId);
              addLog(
                `   ↳ 🛡️ ${ally.name} tiêu hao [${resDebuff.blocker.name}], kháng thành công [${ef.name}]!`,
              );
            } else {
              const icon = ef.type === EFFECT_TYPES.CONTROL ? "❄️" : "☣️";
              pushPopup(ally.instanceId, `${icon} ${ef.name}`, "debuff");
              addLog(
                `   ↳ ${ally.name} dính [${ef.name}] (${ef.duration} hiệp).`,
              );
              if (ef.type === EFFECT_TYPES.CONTROL) {
                triggerAllyControlledPassives({ pushPopup, passiveIds });
              }
            }
          }
        }
      }
    }

    setActiveAction({
      side: "ENEMY",
      casterId: enemy.instanceId,
      targetIds: [...affectedIds],
      passiveIds: [...passiveIds],
      actionType,
      bannerText: `${enemy.avatar} ${enemy.name} dùng [${skill.name}] lên ${targetLabel}!`,
      popups,
    });

    await sleep(BATTLE_CONFIG.ENEMY_STEP_MS);

    if (checkBattleEnd()) {
      setActiveAction(null);
      return;
    }
  }

  setActiveAction(null);
  await processEndOfRound();

  if (!checkBattleEnd()) {
    battleState.round += 1;
    battleState.teamAP = battleState.maxTeamAP;
    battleState.phase = "PLAYER_TURN";

    for (const unit of [...battleState.allies, ...battleState.enemies]) {
      unit.usedOncePerRound = {};
      unit.triggerCountsThisRound = {};
      unit.moxieGainedThisRound = 0;
    }

    addLog(
      `🔄 Hiệp ${battleState.round} bắt đầu! Hồi đầy ${battleState.teamAP} AP.`,
    );

    for (const unit of battleState.allies) {
      if (unit.isDead) continue;
      runTriggers(unit, TRIGGERS.TURN_START);

      const wisdomEf = unit.triggeredEffects.find((e) => e.damageLostPerStack);
      if (wisdomEf && unit.damageLostThisRound >= wisdomEf.damageLostPerStack) {
        const stacks = Math.floor(
          unit.damageLostThisRound / wisdomEf.damageLostPerStack,
        );
        for (const ally of battleState.allies) {
          if (ally.isDead) continue;
          for (let s = 0; s < stacks; s++) {
            addBuff(ally, wisdomEf);
          }
        }
        addLog(
          `📖 ${unit.name} mất ${unit.damageLostThisRound} Khiên/HP ở hiệp trước → Toàn đội nhận +${stacks} tầng [${wisdomEf.name}]!`,
        );
      }
      unit.damageLostThisRound = 0;
    }

    for (const enemy of battleState.enemies) {
      if (enemy.isDead) continue;
      runTriggers(enemy, TRIGGERS.TURN_START);
    }
  }
  notifyUI();
}

async function processEndOfRound() {
  const allUnits = [...battleState.allies, ...battleState.enemies];
  const dotIds = new Set();
  const healIds = new Set();
  const popups = {};
  const pushPopup = (unitId, text, kind) => {
    if (!popups[unitId]) popups[unitId] = [];
    popups[unitId].push({ text, kind });
  };

  const anyAllyHasShield = battleState.allies.some((a) => !a.isDead && a.shield > 0);
  if (anyAllyHasShield) {
    for (const provider of battleState.allies) {
      if (provider.isDead) continue;
      for (const ef of provider.triggeredEffects) {
        if (
          ef.trigger === TRIGGERS.TURN_END &&
          ef.condition?.teamHasShield &&
          ef.type === EFFECT_TYPES.HEAL
        ) {
          const aliveAllies = battleState.allies.filter((a) => !a.isDead);
          const lowest = [...aliveAllies].sort(
            (a, b) => a.currentHp / a.maxHp - b.currentHp / b.maxHp,
          )[0];
          if (lowest) {
            const rawHeal =
              getEffectiveStat(provider, ef.scaleStat || STATS.HP) *
              (ef.multiplier || 0.1);
            const healed = applyHeal(provider, lowest, rawHeal);
            if (healed > 0) {
              healIds.add(lowest.instanceId);
              pushPopup(lowest.instanceId, `⚡ +${healed} HP`, "heal");
              addLog(
                `⚡ ${lowest.name} hồi +${healed} HP từ [${ef.name}] của ${provider.name}.`,
              );
            }
          }
        }
      }
    }
  }

  for (const unit of allUnits) {
    if (unit.isDead) continue;

    for (const b of unit.buffs) {
      if (
        b.type === EFFECT_TYPES.HEAL &&
        b.trigger === TRIGGERS.TURN_END &&
        !unit.isDead
      ) {
        const healer = battleState.allies.find(
          (a) => a.instanceId === b.healerInstanceId,
        );
        const rawHeal =
          (b.sourceStatVal || unit.maxHp) * (b.multiplier || 0.08);
        const healed = applyHeal(healer, unit, rawHeal);
        if (healed > 0) {
          healIds.add(unit.instanceId);
          pushPopup(unit.instanceId, `🌸 +${healed} HP`, "heal");
          addLog(`🌸 ${unit.name} hồi +${healed} HP từ [${b.name}].`);
        }
      }
    }

    const dotStacks = unit.debuffs.filter((d) => d.type === EFFECT_TYPES.DOT);
    if (dotStacks.length > 0 && !unit.isDead) {
      let totalDotDmg = 0;
      for (const d of dotStacks) {
        const def = getEffectiveStat(unit, STATS.DEF);
        const res = getEffectiveStat(unit, STATS.DMG_RES);
        const raw =
          (d.sourceAtk || 0) *
          normalizeDamageMultiplier(d.multiplier || 0.25);
        const dotDmg = Math.max(
          1,
          Math.round(
            raw *
              (BATTLE_CONFIG.DEF_CONSTANT /
                (BATTLE_CONFIG.DEF_CONSTANT + def)) *
              Math.max(0, 1 - res / 100),
          ),
        );
        totalDotDmg += dotDmg;
        if (d.sourceInstanceId) {
          const caster = battleState.allies.find(
            (a) => a.instanceId === d.sourceInstanceId,
          );
          if (caster?.matchStats) caster.matchStats.damageDealt += dotDmg;
        }
      }
      applyDamage(unit, totalDotDmg);
      dotIds.add(unit.instanceId);
      pushPopup(unit.instanceId, `🔥 -${totalDotDmg}`, "dot");
      addLog(
        `🔥 ${unit.name} chịu ${totalDotDmg} sát thương từ ${dotStacks.length} tầng DOT.`,
      );
    }

    for (const s of unit.shields) {
      s.duration -= 1;
    }
    syncShieldTotal(unit);

    unit.buffs = unit.buffs.filter((b) => {
      if (b.isSpecialStack || b.noExpiry) return true;
      if (b.independentStacks) {
        b.stackTimers = b.stackTimers.map((t) => t - 1).filter((t) => t > 0);
        return b.stackTimers.length > 0;
      }
      b.duration -= 1;
      return b.duration > 0;
    });

    unit.debuffs = unit.debuffs.filter((d) => {
      d.duration -= 1;
      return d.duration > 0;
    });
  }

  if (dotIds.size > 0 || healIds.size > 0) {
    setActiveAction({
      side: dotIds.size > 0 ? "ENEMY" : "ALLY",
      casterId: null,
      targetIds: [],
      dotIds: [...dotIds],
      passiveIds: [...healIds],
      actionType: "DOT_PHASE",
      bannerText:
        "⏳ Hiệu ứng cuối hiệp (Thiêu đốt / Tê / Hồi phục) kích hoạt!",
      popups,
    });
    await sleep(BATTLE_CONFIG.DOT_ANIM_MS);
    setActiveAction(null);
  }
}

function checkBattleEnd() {
  const allEnemiesDead = battleState.enemies.every((e) => e.isDead);
  const allAlliesDead = battleState.allies.every((a) => a.isDead);

  if (allEnemiesDead) {
    battleState.phase = "VICTORY";
    addLog("🏆 CHIẾN THẮNG! Toàn bộ kẻ địch đã bị tiêu diệt.");
    if (battleState.mode === "STORY" || battleState.mode === "ADVENTURE") {
      const reward = recordBattleResult({
        mode: battleState.mode,
        stage: battleState.stage,
        isVictory: true,
        round: battleState.round,
        matchStats: battleState.allies.map((a) => a.matchStats),
        branchId: battleState.branchId,
        alliesAlive: battleState.allies.filter((a) => !a.isDead).length,
      });
      battleState.progressReward = reward;
      addLog(
        `🪙 Nhận +${reward.tokensEarned} Token (Tổng: ${reward.totalTokens}).${reward.newlyUnlockedFeatures.length ? ` Mở khóa: ${reward.newlyUnlockedFeatures.join(", ")}!` : ""}`,
      );
    }
    return true;
  }
  if (allAlliesDead) {
    battleState.phase = "DEFEAT";
    addLog("💀 THẤT BẠI! Đội hình của bạn đã bị hạ gục.");
    if (battleState.mode === "STORY" || battleState.mode === "ADVENTURE") {
      const reward = recordBattleResult({
        mode: battleState.mode,
        stage: battleState.stage,
        isVictory: false,
        round: battleState.round,
        matchStats: battleState.allies.map((a) => a.matchStats),
        branchId: battleState.branchId,
        alliesAlive: 0,
      });
      battleState.progressReward = reward;
      if (reward.tokensEarned > 0) {
        addLog(`🪙 Nhận +${reward.tokensEarned} Token quy đổi (Tổng: ${reward.totalTokens}).`);
      }
    }
    return true;
  }
  return false;
}