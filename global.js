import { CHARACTERS, CARDS, PASSIVES } from "./char/char.js";
import { ENEMIES } from "./enemy.js";
import { EFFECT_INFO, DAMAGE_TYPES } from "./info.js";
import { STATS, EFFECT_TYPES, OPS, TRIGGERS } from "./constants.js";
import {
  battleState,
  initBattle,
  playPlayerCard,
  endPlayerTurn,
  selectAlly,
  cycleAlly,
  selectTarget,
  canUseCard,
  getCardAvatar,
  isWeakTo,
  getEffectiveStat,
  generateRandomEnemyWave,
  AVATARS,
} from "./battle.js";

const roundLabel = document.getElementById("round-label");
const phaseLabel = document.getElementById("phase-label");
const apDots = document.getElementById("ap-dots");
const apText = document.getElementById("ap-text");
const btnEndTurn = document.getElementById("btn-end-turn");
const btnLiveStats = document.getElementById("btn-live-stats");
const btnReset = document.getElementById("btn-reset");
const btnPrevAlly = document.getElementById("btn-prev-ally");
const btnNextAlly = document.getElementById("btn-next-ally");
const alliesList = document.getElementById("allies-list");
const enemiesList = document.getElementById("enemies-list");
const cardsOwnerTitle = document.getElementById("cards-owner-title");
const cardsGrid = document.getElementById("cards-grid");
const battleLog = document.getElementById("battle-log");
const logDrawer = document.getElementById("log-drawer");
const btnToggleLog = document.getElementById("btn-toggle-log");
const btnCloseLog = document.getElementById("btn-close-log");
const logBadge = document.getElementById("log-badge");
const resultBanner = document.getElementById("result-banner");
const actionCallout = document.getElementById("action-callout");
const tooltip = document.getElementById("tooltip");

const charModalBackdrop = document.getElementById("char-modal-backdrop");
const charModalTitle = document.getElementById("char-modal-title");
const charModalBody = document.getElementById("char-modal-body");
const btnCloseCharModal = document.getElementById("btn-close-char-modal");

const resultModalBackdrop = document.getElementById("result-modal-backdrop");
const resultModal = document.getElementById("result-modal");
const resultModalTitle = document.getElementById("result-modal-title");
const resultModalSub = document.getElementById("result-modal-sub");
const resultModalBody = document.getElementById("result-modal-body");
const btnResultReplay = document.getElementById("btn-result-replay");
const btnResultTeam = document.getElementById("btn-result-team");
const btnResultClose = document.getElementById("btn-result-close");

const teamModalBackdrop = document.getElementById("team-modal-backdrop");
const teamCountBadge = document.getElementById("team-count-badge");
const enemyPreviewList = document.getElementById("enemy-preview-list");
const selectedTeamSlots = document.getElementById("selected-team-slots");
const rosterGrid = document.getElementById("roster-grid");
const btnTeamClear = document.getElementById("btn-team-clear");
const btnTeamAuto = document.getElementById("btn-team-auto");
const btnStartBattle = document.getElementById("btn-start-battle");

const MAX_SLOTS = 4;
const MAX_VISIBLE_TAGS = 3;
const DEATH_ANIM_MS = 900;

const PERCENT_STATS = new Set([
  STATS.CRIT_RATE,
  STATS.CRIT_DMG,
  STATS.DMG_DEALT,
  STATS.DMG_TAKEN,
  STATS.DMG_REDUCTION,
  STATS.ELEMENTAL_DMG,
  STATS.REALITY_DMG,
  STATS.HEAL_BONUS,
  STATS.SHIELD_BONUS,
  STATS.DEF_PEN,
  STATS.RES_PEN,
]);

const STAT_NAMES = {
  [STATS.CRIT_RATE]: "Crit Rate",
  [STATS.CRIT_DMG]: "Crit DMG",
  [STATS.DMG_DEALT]: "DMG Dealt",
  [STATS.DMG_TAKEN]: "DMG Taken",
  [STATS.DMG_REDUCTION]: "DMG Reduction",
  [STATS.ELEMENTAL_DMG]: "Elemental DMG",
  [STATS.REALITY_DMG]: "Reality DMG",
  [STATS.HEAL_BONUS]: "Heal Bonus",
  [STATS.SHIELD_BONUS]: "Shield Bonus",
  [STATS.DEF_PEN]: "DEF Pen",
  [STATS.RES_PEN]: "RES Pen",
};

function getEffectUnit(effect) {
  return effect.op === OPS.PERCENT || PERCENT_STATS.has(effect.stat) ? "%" : "";
}

function formatStatName(stat) {
  return STAT_NAMES[stat] || stat;
}

let currentEnemyIds = generateRandomEnemyWave();
const ROSTER_AVATARS = AVATARS;

const RECOMMENDED_TEAM_PRESETS = [
  ["char_01", "char_05", "char_04", "char_02"],
  ["char_01", "char_03", "char_04", "char_07"],
  ["char_03", "char_04", "char_05", "char_02"],
  ["char_03", "char_06", "char_01", "char_02"],
  ["char_06", "char_08", "char_03", "char_07"],
  ["char_06", "char_04", "char_05", "char_02"],
  ["char_01", "char_07", "char_05", "char_04"],
  ["char_06", "char_07", "char_05", "char_03"],
  ["char_06", "char_08", "char_04", "char_02"],
  ["char_01", "char_08", "char_07", "char_04"],
  ["char_09", "char_06", "char_08", "char_07"],
  ["char_09", "char_03", "char_05", "char_02"],
  ["char_10", "char_04", "char_01", "char_03"],
  ["char_11", "char_05", "char_04", "char_02"],
];

const ELEM_CLASS_MAP = {
  [DAMAGE_TYPES.FIRE]: "elem-fire",
  [DAMAGE_TYPES.ICE]: "elem-ice",
  [DAMAGE_TYPES.LIGHTNING]: "elem-lightning",
  [DAMAGE_TYPES.SPIRIT]: "elem-spirit",
  [DAMAGE_TYPES.PHYSICAL]: "elem-physical",
  [DAMAGE_TYPES.INTELLECT]: "elem-intellect",
};

let selectedTeamIds = Object.keys(CHARACTERS).slice(0, MAX_SLOTS);
let lastRenderedAllyId = null;
let hasShownResultModal = false;
let resultModalTimer = null;
let draggedSlotIdx = null;

const dyingStartMap = new Map();
const hiddenDeadIds = new Set();

let prevLogCount = 0;
let prevTopLog = null;
let unreadLogCount = 0;

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildShieldTooltip(unit) {
  const details = (unit.shields || [])
    .map(
      (s) =>
        `<div>• <b>${s.name}</b>: ${s.amount} (còn ${s.duration} hiệp)</div>`,
    )
    .join("");
  return `<div class="tt-title">🛡️ Khiên bảo vệ (Tổng: ${unit.shield})</div>
          <div class="tt-sub">Hấp thụ sát thương trước khi trừ vào HP</div>
          ${details}`;
}

function buildBuffTooltip(b) {
  const title = `✨ ${b.name}`;
  if (b.type === EFFECT_TYPES.HEAL && b.trigger === TRIGGERS.TURN_END) {
    const pct = Math.round((b.multiplier || 0) * 100);
    const approx = Math.round((b.sourceStatVal || 0) * (b.multiplier || 0));
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: Hồi phục cuối hiệp • Còn ${b.duration} hiệp</div>
            <div>Cuối mỗi hiệp hồi ${pct}% ${b.scaleStat?.toUpperCase() || "HP"} (~${approx} HP gốc). Khi mang hiệu ứng này, đồng minh nhận thêm +30% Crit DMG từ Phúc Lành Cổ Thụ.</div>`;
  }
  if (b.id === "taunt" && EFFECT_INFO.taunt) {
    return `<div class="tt-title">${EFFECT_INFO.taunt.icon} ${b.name}</div>
            <div class="tt-sub">Loại: ${EFFECT_INFO.taunt.category} • Còn ${b.duration} hiệp</div>
            <div>${EFFECT_INFO.taunt.description}</div>`;
  }
  if (b.blocksControl || b.id === "paradox") {
    const info = EFFECT_INFO.paradox;
    return `<div class="tt-title">${info?.icon || "⚡"} ${b.name}</div>
            <div class="tt-sub">Loại: ${info?.category || "Buff đặc biệt"} • Không hết hạn</div>
            <div>${info?.description || "Kháng 1 lần dính hiệu ứng Khống chế."}</div>`;
  }
  if (b.healReceivedBonus || b.shieldReceivedBonus) {
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: Buff hỗ trợ • Còn ${b.duration} hiệp</div>
            <div>Tăng <b>+${b.healReceivedBonus || 0}% trị liệu nhận vào</b> và <b>+${b.shieldReceivedBonus || 0}% giá trị khiên nhận vào</b>.</div>`;
  }
  if (b.multiStats) {
    const parts = Object.entries(b.multiStats)
      .map(([k, v]) => `<b>+${v}% ${k}</b>`)
      .join(" và ");
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: Buff chỉ số gộp • Còn ${b.duration} hiệp</div>
            <div>Tăng ${parts}.</div>`;
  }
  if (b.groupStatBonus) {
    const info = EFFECT_INFO[b.id];
    return `<div class="tt-title">${info?.icon || "⛅"} ${b.name}</div>
            <div class="tt-sub">Loại: ${info?.category || "Buff đặc biệt"} • Còn ${b.duration} hiệp</div>
            <div>${info?.description || "Nhân vật Nguyên tố tăng +15% DEF Pen; nhân vật Siêu thực tăng +12% RES Pen."}</div>`;
  }
  if (b.isSpecialStack) {
    const info = EFFECT_INFO[b.id];
    const stacks = b.stacks || 1;
    return `<div class="tt-title">${info?.icon || "🔥"} ${b.name} (${stacks}/${b.maxStacks})</div>
            <div class="tt-sub">Loại: ${info?.category || "Tích tầng đặc biệt"} • Tồn tại đến khi dùng Ultimate</div>
            <div>${info?.description || "Tầng tích lũy đặc biệt."}</div>`;
  }
  const count = b.independentStacks ? b.stackTimers.length : b.stacks || 1;
  const totalVal = b.value * count;
  const unitStr = getEffectUnit(b);
  const timerStr = b.independentStacks
    ? `Số tầng: ${count}/${b.maxStacks} (Lượt từng tầng: [${b.stackTimers.join(", ")}])`
    : `Còn ${b.duration} hiệp${b.maxStacks > 1 ? ` • Tầng: ${count}/${b.maxStacks}` : ""}`;
  return `<div class="tt-title">${title}</div>
          <div class="tt-sub">Loại: Buff chỉ số • ${timerStr}</div>
          <div>Tăng <b>+${totalVal}${unitStr} ${formatStatName(b.stat)}</b>${count > 1 ? ` (${b.value}${unitStr} × ${count} tầng)` : ""}.</div>`;
}

function normalizeDamageMultiplier(multiplier = 0) {
  return multiplier > 20 ? multiplier / 100 : multiplier;
}

function formatDamageMultiplierPercent(multiplier = 0) {
  return Math.round(normalizeDamageMultiplier(multiplier) * 100);
}

function buildDebuffTooltip(d) {
  const info = EFFECT_INFO[d.id];
  const icon = info?.icon || (d.type === EFFECT_TYPES.CONTROL ? "💫" : "🌀");
  const title = `${icon} ${d.name}`;

  if (d.type === EFFECT_TYPES.CONTROL) {
    const category = info?.category || "Khống chế (Control)";
    const desc =
      info?.description || "Không thể hành động trong thời gian hiệu lực.";
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: ${category} • Còn ${d.duration} hiệp</div>
            <div>${desc}</div>`;
  }
  if (d.type === EFFECT_TYPES.DOT) {
    const pct = formatDamageMultiplierPercent(d.multiplier);
    const stacks = d.stacks || 1;
    const raw = Math.round(
      (d.sourceAtk || 0) * normalizeDamageMultiplier(d.multiplier || 0),
    );
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: Sát thương theo lượt (DOT) • Còn ${d.duration} hiệp${stacks > 1 ? ` • ${stacks} tầng` : ""}</div>
            <div>Cuối mỗi hiệp gây sát thương bằng ${pct}% ATK người thi triển (~${raw} sát thương thô). Tối đa 20 tầng/mục tiêu.</div>`;
  }
  if (d.bounceBonusStat) {
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: ${info?.category || "Đánh dấu"} • Còn ${d.duration} hiệp</div>
            <div>${info?.description || `Chịu thêm +${d.bounceBonusValue}% ${d.bounceBonusStat} từ các đòn Bounce Attack.`}</div>`;
  }
  if (d.ownerBonusStat) {
    return `<div class="tt-title">${title}</div>
            <div class="tt-sub">Loại: ${info?.category || "Đánh dấu"} • Còn ${d.duration} hiệp</div>
            <div>${info?.description || `Tăng +${d.ownerBonusValue}% ${d.ownerBonusStat} cho người gắn.`}</div>`;
  }
  const unitStr = getEffectUnit(d);
  const isDmgTaken = d.stat === STATS.DMG_TAKEN;
  const subType = isDmgTaken
    ? "Debuff tăng sát thương nhận vào"
    : "Debuff giảm chỉ số";
  const detailText =
    info?.description ||
    (isDmgTaken
      ? `Tăng <b>+${d.value}${unitStr} sát thương nhận vào</b>.`
      : `Giảm <b>-${d.value}${unitStr} ${formatStatName(d.stat)}</b>.`);

  return `<div class="tt-title">${title}</div>
          <div class="tt-sub">Loại: ${subType} • Còn ${d.duration} hiệp</div>
          <div>${detailText}</div>`;
}

function formatPassiveEffectItem(ef) {
  const isDebuff =
    ef.type === EFFECT_TYPES.STAT_DOWN ||
    ef.type === EFFECT_TYPES.DOT ||
    ef.type === EFFECT_TYPES.CONTROL;
  const categoryLabel = isDebuff ? "Debuff" : "Buff";
  const cls = isDebuff ? "eff-debuff" : "eff-buff";

  let actionDesc = "";
  if (ef.isSpecialStack) {
    const info = EFFECT_INFO[ef.id];
    actionDesc = info?.description || `Tích tối đa ${ef.maxStacks || 10} tầng.`;
  } else if (ef.type === EFFECT_TYPES.STAT_UP) {
    const unitStr = getEffectUnit(ef);
    actionDesc = `Tăng +${ef.value}${unitStr} ${formatStatName(ef.stat)}`;
    if (ef.maxStacks > 1) {
      actionDesc += ` (tối đa ${ef.maxStacks} tầng${ef.independentStacks ? ", đếm lượt riêng" : ""})`;
    }
    if (ef.followUpBounceMultiplier) {
      actionDesc += ` + đánh theo sau ${formatDamageMultiplierPercent(ef.followUpBounceMultiplier)}% ATK (Bounce)`;
    }
  } else if (ef.type === EFFECT_TYPES.STAT_DOWN) {
    const unitStr = getEffectUnit(ef);
    actionDesc = ef.ownerBonusStat
      ? `Tăng +${ef.ownerBonusValue}% ${ef.ownerBonusStat} cho bản thân`
      : `Giảm -${ef.value}${unitStr} ${formatStatName(ef.stat)}`;
  } else if (ef.type === EFFECT_TYPES.HEAL) {
    const pct = Math.round((ef.multiplier || 0) * 100);
    actionDesc = `Hồi ${pct}% ${ef.scaleStat?.toUpperCase() || "HP"}`;
  } else if (ef.type === EFFECT_TYPES.REGEN) {
    const unitStr = getEffectUnit(ef);
    actionDesc = `Hồi +${ef.value}${unitStr} ${formatStatName(ef.stat)}`;
  } else if (ef.type === EFFECT_TYPES.DOT) {
    const pct = formatDamageMultiplierPercent(ef.multiplier);
    actionDesc = `Gây sát thương ${pct}% ATK mỗi cuối hiệp`;
  } else if (ef.allowShieldStack) {
    actionDesc = `Cho phép cộng dồn Khiên (tối đa ${Math.round((ef.shieldCapDefMult || 7) * 100)}% DEF)`;
  } else {
    actionDesc = ef.type || "Hiệu ứng đặc biệt";
  }

  const durationText = ef.isSpecialStack
    ? "Đến khi dùng Ult"
    : ef.duration
      ? `${ef.duration} hiệp`
      : "Theo điều kiện / Tức thì";

  return `<div class="tt-effect-item ${cls}">
            <div><b>${ef.name}</b> <span style="color:#94a3b8;">[${categoryLabel} • ${durationText}]</span></div>
            <div>${actionDesc}</div>
          </div>`;
}

function buildPassiveTooltip(unit) {
  if (!unit.passiveInfo) {
    return `<div class="tt-title">${unit.avatar} ${unit.name}</div>
            <div class="tt-sub">Nội tại: Không có</div>
            <div>Đơn vị này chưa có kỹ năng nội tại.</div>`;
  }

  const effects = unit.passiveInfo.effects || [];
  const effectsHtml = effects.length
    ? `<div class="tt-divider"></div>
       <div class="tt-section-label">Hiệu ứng kèm theo</div>
       ${effects.map(formatPassiveEffectItem).join("")}`
    : "";

  return `<div class="tt-title">📖 Nội tại: ${unit.passiveInfo.name}</div>
          <div class="tt-sub">${unit.name} (${unit.damageGroup} - ${unit.damageType})</div>
          <div>${unit.passiveInfo.description}</div>
          ${effectsHtml}`;
}

function describeCard(card) {
  const parts = [];

  const effectParts = (card.effects || []).map((ef) => {
    if (ef.type === EFFECT_TYPES.HEAL) {
      const pct = Math.round((ef.multiplier || 0) * 100);
      const stat = ef.scaleStat?.toUpperCase() || "HP";
      return ef.trigger === TRIGGERS.TURN_END
        ? `${ef.name} (hồi ${pct}% ${stat}/hiệp, ${ef.duration} hiệp)`
        : `${ef.name} (${pct}% ${stat})`;
    }
    if (ef.type === EFFECT_TYPES.SHIELD) {
      return `${ef.name} (${Math.round((ef.multiplier || 0) * 100)}% ${ef.scaleStat?.toUpperCase() || "DEF"}, ${ef.duration || 2} hiệp)`;
    }
    if (ef.type === EFFECT_TYPES.STAT_UP) {
      if (ef.isTaunt || ef.id === "taunt") {
        const extra =
          ef.stat && ef.value !== undefined ? `, +${ef.value}% ${formatStatName(ef.stat)}` : "";
        return `Nhận [${ef.name}] (Hút đòn đơn${extra}, ${ef.duration} hiệp)`;
      }
      if (ef.healReceivedBonus || ef.shieldReceivedBonus) {
        return `${ef.name} (+${ef.healReceivedBonus || 0}% Trị liệu & +${ef.shieldReceivedBonus || 0}% Khiên nhận vào, ${ef.duration} hiệp)`;
      }
      if (ef.multiStats) {
        const parts = Object.entries(ef.multiStats)
          .map(([k, v]) => `+${v}% ${formatStatName(k)}`)
          .join(" & ");
        return `${ef.name} (${parts}, ${ef.duration} hiệp)`;
      }
      if (ef.groupStatBonus) {
        return `Nhận [${ef.name}] (Nguyên tố +15% DEF Pen / Siêu thực +12% RES Pen, ${ef.duration} hiệp)`;
      }
      if (!ef.stat || ef.value === undefined) {
        return `Nhận [${ef.name}] (${ef.duration} hiệp)`;
      }
      const unitStr = getEffectUnit(ef);
      const condNote = ef.targetCondition
        ? ` (${[...(ef.targetCondition.damageTypes || []), ...(ef.targetCondition.roles || [])].join("/")})`
        : "";
      return `${ef.name}${condNote} (+${ef.value}${unitStr} ${formatStatName(ef.stat)}, ${ef.duration} hiệp)`;
    }
    if (ef.type === EFFECT_TYPES.STAT_DOWN) {
      if (ef.bounceBonusStat) {
        return `Gắn [${ef.name}] (+${ef.bounceBonusValue}% ${ef.bounceBonusStat} cho đòn Bounce, ${ef.duration} hiệp)`;
      }
      if (ef.ownerBonusStat) {
        return `Gắn [${ef.name}] (+${ef.ownerBonusValue}% ${ef.ownerBonusStat} cho bản thân, ${ef.duration} hiệp)`;
      }
      if (!ef.stat || ef.value === undefined) {
        return `Gắn [${ef.name}] (${ef.duration} hiệp)`;
      }
      const unitStr = getEffectUnit(ef);
      const isDmgTaken = ef.stat === STATS.DMG_TAKEN;
      return isDmgTaken
        ? `${ef.name} (+${ef.value}${unitStr} ST nhận vào, ${ef.duration} hiệp)`
        : `${ef.name} (-${ef.value}${unitStr} ${formatStatName(ef.stat)}, ${ef.duration} hiệp)`;
    }
    if (ef.type === EFFECT_TYPES.CONTROL) {
      return `Gắn [${ef.name}] (${ef.duration} hiệp)`;
    }
    if (ef.type === EFFECT_TYPES.DOT) {
      const stacks = ef.stacksToApply || 1;
      return `Gắn ${stacks} tầng [${ef.name}] (${formatDamageMultiplierPercent(ef.multiplier)}% ATK, ${ef.duration} hiệp, tối đa ${ef.maxStacksPerTarget || 20})`;
    }
    if (ef.type === EFFECT_TYPES.CLEANSE) {
      return `Xóa ${ef.count || 1} debuff${ef.prioritizeControl ? " (ưu tiên Khống chế)" : ""}`;
    }
    if (ef.type === EFFECT_TYPES.BOUNCE_DAMAGE) {
      return `Nảy ${ef.count} hit (${formatDamageMultiplierPercent(ef.multiplier)}% ATK/hit)`;
    }
    return ef.name;
  });

  if (card.gainStack) {
    const sName =
      card.gainStack.id === "fire_fury"
        ? "Hỏa Nộ"
        : card.gainStack.id === "bullseyed"
          ? "Bách Phát Bách Trúng"
          : card.gainStack.id;
    effectParts.unshift(`+${card.gainStack.amount} tầng ${sName}`);
  }
  if (card.onCritGainStack) {
    effectParts.push(`Crit: +${card.onCritGainStack.amount} Hỏa Nộ`);
  }
  if (card.consumeStackBonusDamage) {
    const pct = formatDamageMultiplierPercent(
      card.consumeStackBonusDamage.multiplierPerStack,
    );
    effectParts.push(`Tiêu hao Hỏa Nộ: gây ${pct}% ATK/tầng`);
  }
  if (card.detonateDot) {
    const bonus = card.detonateDot.bonusMultiplier || 0;
    const bonusText = bonus > 0 ? `+${bonus}% ATK/tầng, ` : "";
    effectParts.push(
      `Kích nổ Thiêu đốt (${bonusText}-${card.detonateDot.reduceDurationBy} hiệp)`,
    );
  }
  if (card.perTargetDotMultiplier) {
    effectParts.push(
      `Gây ${card.perTargetDotMultiplier.multiplierPerStack}% ATK DOT × số tầng Thiêu đốt (tối đa ${card.perTargetDotMultiplier.maxStacksCounted || 20})`,
    );
  }

  const dmgText = card.multiplier
    ? `Gây ${formatDamageMultiplierPercent(card.multiplier)}% ATK`
    : null;

  if (card.applyEffectsBeforeDamage) {
    if (effectParts.length) parts.push(...effectParts);
    if (dmgText) parts.push(dmgText);
  } else {
    if (dmgText) parts.push(dmgText);
    if (effectParts.length) parts.push(...effectParts);
  }

  return parts.join(" • ") || "Kỹ năng hỗ trợ";
}

function formatTargetBadge(target) {
  const map = {
    SINGLE: "Đơn",
    MASS: "Diện rộng",
    SELF: "Bản thân",
    ALL_ALLIES: "Toàn đội",
  };
  return map[target] || target;
}

function renderTags(unit) {
  const items = [];
  if (unit.shield > 0) {
    const maxDur = Math.max(...(unit.shields || []).map((s) => s.duration), 1);
    items.push({
      cls: "shield",
      label: `🛡️ ${unit.shield} (${maxDur}t)`,
      tooltip: buildShieldTooltip(unit),
    });
  }
  for (const b of unit.buffs) {
    const stackInfo = b.noExpiry
      ? ""
      : b.isSpecialStack
        ? `x${b.stacks || 1}`
        : b.independentStacks
          ? `x${b.stackTimers.length}`
          : b.stacks > 1
            ? `x${b.stacks} (${b.duration}t)`
            : `(${b.duration}t)`;
    items.push({
      cls: "buff",
      label: `${b.name} ${stackInfo}`,
      tooltip: buildBuffTooltip(b),
    });
  }

  // Gom các DOT cùng id để hiển thị số tầng gọn (VD: Thiêu đốt x5)
  const groupedDots = new Map();
  const otherDebuffs = [];
  for (const d of unit.debuffs) {
    if (d.type === EFFECT_TYPES.DOT) {
      const prev = groupedDots.get(d.id);
      if (prev) {
        prev.count += 1;
        prev.maxDur = Math.max(prev.maxDur, d.duration);
        prev.items.push(d);
      } else {
        groupedDots.set(d.id, {
          id: d.id,
          name: d.name,
          count: 1,
          maxDur: d.duration,
          items: [d],
        });
      }
    } else {
      otherDebuffs.push(d);
    }
  }

  for (const g of groupedDots.values()) {
    const label =
      g.count > 1
        ? `${g.name} x${g.count} (${g.maxDur}t)`
        : `${g.name} (${g.maxDur}t)`;
    const tt = g.items
      .slice(0, 3)
      .map((it) => buildDebuffTooltip({ ...it, stacks: g.count }))
      .join('<div class="tt-divider"></div>');
    items.push({
      cls: "debuff",
      label,
      tooltip: tt,
    });
  }

  for (const d of otherDebuffs) {
    items.push({
      cls: "debuff",
      label: `${d.name} (${d.duration}t)`,
      tooltip: buildDebuffTooltip(d),
    });
  }

  if (items.length <= MAX_VISIBLE_TAGS) {
    return items
      .map(
        (it) =>
          `<span class="tag ${it.cls}" data-tooltip="${escapeAttr(it.tooltip)}">${it.label}</span>`,
      )
      .join("");
  }

  const visible = items.slice(0, MAX_VISIBLE_TAGS - 1);
  const hidden = items.slice(MAX_VISIBLE_TAGS - 1);
  const hiddenTooltip = hidden
    .map((it) => it.tooltip)
    .join('<div class="tt-divider"></div>');

  return [
    ...visible.map(
      (it) =>
        `<span class="tag ${it.cls}" data-tooltip="${escapeAttr(it.tooltip)}">${it.label}</span>`,
    ),
    `<span class="tag more" data-tooltip="${escapeAttr(hiddenTooltip)}">... (+${hidden.length})</span>`,
  ].join("");
}

function scheduleDeathFade(unit) {
  if (!unit.isDead) return;
  if (hiddenDeadIds.has(unit.instanceId) || dyingStartMap.has(unit.instanceId))
    return;

  dyingStartMap.set(unit.instanceId, performance.now());
  setTimeout(() => {
    dyingStartMap.delete(unit.instanceId);
    hiddenDeadIds.add(unit.instanceId);
    render(battleState);
  }, DEATH_ANIM_MS);
}

function renderUnit(unit, idx, isEnemy, selectedIdx, activeAction) {
  const hpPct = Math.round((unit.currentHp / unit.maxHp) * 100);
  const moxiePct =
    unit.maxMoxie > 0 ? Math.round((unit.moxie / unit.maxMoxie) * 100) : 0;

  const popups = activeAction?.popups?.[unit.instanceId] || [];
  const hasCritHit = popups.some(
    (p) => p.kind === "dmg" && String(p.text).includes("💥"),
  );

  const isDying = unit.isDead && dyingStartMap.has(unit.instanceId);
  const isSelected = idx === selectedIdx && !unit.isDead;
  const animClasses = [];
  let inlineStyle = "";

  if (isDying) {
    animClasses.push("dying");
    const elapsed = Math.min(
      DEATH_ANIM_MS,
      Math.max(
        0,
        Math.round(performance.now() - dyingStartMap.get(unit.instanceId)),
      ),
    );
    inlineStyle = `style="animation-delay: -${elapsed}ms;"`;
  } else if (activeAction) {
    if (activeAction.casterId === unit.instanceId) {
      animClasses.push(isEnemy ? "anim-cast-enemy" : "anim-cast-ally");
    }
    if (activeAction.targetIds?.includes(unit.instanceId)) {
      if (activeAction.actionType === "SUPPORT") {
        animClasses.push("anim-hit-support");
      } else {
        animClasses.push(hasCritHit ? "anim-hit-crit" : "anim-hit-offense");
      }
    }
    if (activeAction.dotIds?.includes(unit.instanceId)) {
      animClasses.push("anim-dot-hit");
    }
    if (activeAction.passiveIds?.includes(unit.instanceId)) {
      animClasses.push("anim-passive-proc");
    }
  }

  const popupHtml = popups.length
    ? `<div class="popup-stack">${popups
        .map((p) => {
          const isCrit = p.kind === "dmg" && String(p.text).includes("💥");
          const cls = isCrit ? "crit" : p.kind;
          const label = isCrit ? `CRIT! ${p.text}` : p.text;
          return `<div class="popup-badge ${cls}">${label}</div>`;
        })
        .join("")}</div>`
    : "";

  const cardClasses = [
    "unit-card",
    isSelected ? (isEnemy ? "selected-enemy" : "selected-ally") : "",
    ...animClasses,
  ].join(" ");

  const isControlled =
    !unit.isDead &&
    unit.debuffs.some((d) => d.type === EFFECT_TYPES.CONTROL);
  const avtClass = [
    isEnemy ? (unit.tier === "BOSS" ? "avatar boss" : "avatar") : "avatar ally",
    isControlled ? "is-controlled" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const dataAttr = isEnemy
    ? `data-enemy-idx="${idx}"`
    : `data-ally-idx="${idx}"`;
  const inspectAttr = !isEnemy ? `data-inspect-ally="${idx}"` : "";
  const activeAlly = battleState.allies[battleState.selectedAllyIndex];
  const showWeaknessArrow =
    isEnemy && !unit.isDead && activeAlly && isWeakTo(unit, activeAlly);

  const weaknessArrowHtml = showWeaknessArrow
    ? `<div class="weakness-indicator" data-tooltip="${escapeAttr(
        `<div class="tt-title">⬆️ Khắc hệ (+20% Sát thương)</div>
         <div><b>${activeAlly.name}</b> (${activeAlly.damageType}) khắc điểm yếu của <b>${unit.name}</b>.</div>`,
      )}">▲</div>`
    : "";

  return `
        <div class="${cardClasses}" ${dataAttr} ${inlineStyle}>
          ${popupHtml}
          ${weaknessArrowHtml}
          <div class="${avtClass}" ${inspectAttr} data-tooltip="${escapeAttr(buildPassiveTooltip(unit))}">${unit.avatar}</div>
          <div class="unit-info">
            <div class="unit-header">
              <span class="unit-name">${unit.name}</span>
              <span class="unit-role">${isEnemy ? unit.tier : `${unit.role} • ${unit.playstyle}`}</span>
            </div>
            <div class="bars-row">
              <div class="bar-wrap">
                <div class="bar-text"><span>HP</span><span>${unit.currentHp}/${unit.maxHp}</span></div>
                <div class="bar-bg"><div class="bar-hp ${isEnemy ? "enemy" : ""}" style="width:${hpPct}%"></div></div>
              </div>
              <div class="bar-wrap">
                ${
                  unit.maxMoxie > 0
                    ? `<div class="bar-text"><span>Moxie</span><span>${unit.moxie}/${unit.maxMoxie}</span></div>
                       <div class="bar-bg"><div class="bar-moxie" style="width:${moxiePct}%"></div></div>`
                    : `<div class="bar-text"><span>Moxie</span><span>—</span></div>
                       <div class="bar-bg"></div>`
                }
              </div>
            </div>
            <div class="tags">${renderTags(unit)}</div>
          </div>
        </div>
    `;
}

function renderFixedSlots(units, isEnemy, selectedIdx, activeAction) {
  const slots = [];
  for (let i = 0; i < MAX_SLOTS; i++) {
    const unit = units[i];
    if (!unit) {
      slots.push(`<div class="unit-slot-empty"></div>`);
      continue;
    }
    if (unit.isDead) {
      scheduleDeathFade(unit);
      if (hiddenDeadIds.has(unit.instanceId)) {
        slots.push(`<div class="unit-slot-empty"></div>`);
        continue;
      }
    }
    slots.push(renderUnit(unit, i, isEnemy, selectedIdx, activeAction));
  }
  return slots.join("");
}

function updateUnreadLogTracking(logs) {
  if (!logs || logs.length === 0) {
    prevLogCount = 0;
    prevTopLog = null;
    unreadLogCount = 0;
    return;
  }

  let added = 0;
  if (prevTopLog === null) {
    added = logs.length;
  } else if (logs[0] !== prevTopLog || logs.length !== prevLogCount) {
    const prevIdx = logs.indexOf(prevTopLog);
    added = prevIdx === -1 ? logs.length : prevIdx;
  }

  if (added > 0) {
    unreadLogCount = Math.min(logs.length, unreadLogCount + added);
  }
  prevLogCount = logs.length;
  prevTopLog = logs[0];
}

function renderLogs(logs) {
  battleLog.innerHTML = logs
    .map((line, idx) => {
      const cls = idx < unreadLogCount ? "unread" : "read";
      return `<div class="log-entry ${cls}">${line}</div>`;
    })
    .join("");

  logBadge.textContent = unreadLogCount > 99 ? "99+" : unreadLogCount;
  logBadge.classList.toggle("all-read", unreadLogCount === 0);
}

function render(state) {
  tooltip.style.display = "none";

  roundLabel.textContent = `Hiệp ${state.round}`;
  const phaseMap = {
    PLAYER_TURN: "Lượt của bạn",
    ENEMY_TURN: "Lượt kẻ địch...",
    VICTORY: "Chiến thắng!",
    DEFEAT: "Thất bại!",
  };
  phaseLabel.textContent = phaseMap[state.phase];
  apText.textContent = `${state.teamAP}/${state.maxTeamAP}`;
  apDots.innerHTML = Array.from({ length: state.maxTeamAP })
    .map(
      (_, i) =>
        `<div class="ap-dot ${i < state.teamAP ? "active" : ""}"></div>`,
    )
    .join("");

  btnEndTurn.disabled = state.phase !== "PLAYER_TURN";

  actionCallout.className = "action-callout";
  if (state.activeAction) {
    actionCallout.textContent = state.activeAction.bannerText;
    actionCallout.classList.add(
      state.activeAction.side === "ALLY" ? "ally-act" : "enemy-act",
    );
  } else {
    actionCallout.textContent =
      state.phase === "ENEMY_TURN"
        ? "👹 Kẻ địch đang chuẩn bị hành động..."
        : "Chọn nhân vật & chiêu thức để hành động (Hover vào Avatar hoặc Buff/Debuff để xem chi tiết)";
  }

  resultBanner.className = "banner";
  resultBanner.style.cursor = "default";
  if (state.phase === "VICTORY") {
    resultBanner.classList.add("win");
    resultBanner.style.cursor = "pointer";
    resultBanner.textContent =
      "🏆 CHIẾN THẮNG! (Click vào đây để mở lại bảng thống kê)";
  } else if (state.phase === "DEFEAT") {
    resultBanner.classList.add("lose");
    resultBanner.style.cursor = "pointer";
    resultBanner.textContent =
      "💀 THẤT BẠI! (Click vào đây để mở lại bảng thống kê)";
  }

  if (
    (state.phase === "VICTORY" || state.phase === "DEFEAT") &&
    !hasShownResultModal
  ) {
    hasShownResultModal = true;
    resultModalTimer = setTimeout(() => {
      resultModalTimer = null;
      openResultModal(battleState);
    }, 450);
  }

  alliesList.innerHTML = renderFixedSlots(
    state.allies,
    false,
    state.selectedAllyIndex,
    state.activeAction,
  );
  alliesList.querySelectorAll("[data-ally-idx]").forEach((el) => {
    el.addEventListener("click", () => selectAlly(Number(el.dataset.allyIdx)));
  });

  enemiesList.innerHTML = renderFixedSlots(
    state.enemies,
    true,
    state.selectedTargetIndex,
    state.activeAction,
  );
  enemiesList.querySelectorAll("[data-enemy-idx]").forEach((el) => {
    el.addEventListener("click", () =>
      selectTarget(Number(el.dataset.enemyIdx)),
    );
  });

  const activeAlly = state.allies[state.selectedAllyIndex];
  if (activeAlly) {
    cardsOwnerTitle.textContent = `Chiêu thức của: ${activeAlly.avatar} ${activeAlly.name}`;
    const allCardIds = [...activeAlly.cards, activeAlly.ultimate].filter(
      Boolean,
    );

    if (lastRenderedAllyId !== activeAlly.instanceId) {
      cardsGrid.classList.remove("swap-anim");
      void cardsGrid.offsetWidth;
      cardsGrid.classList.add("swap-anim");
      lastRenderedAllyId = activeAlly.instanceId;
    }

    cardsGrid.innerHTML = allCardIds
      .map((cardId) => {
        const card = CARDS[cardId];
        const isUlt = card.costType === STATS.MOXIE;
        const usable = canUseCard(activeAlly, cardId);
        const typeCls = `type-${String(card.type || "attack").toLowerCase()}`;
        const descText = describeCard(card);
        const cardTooltip = `<div class="tt-title">${getCardAvatar(card)} ${card.name}</div>
                             <div class="tt-sub">${card.type} • ${formatTargetBadge(card.target)} • ${card.cost} ${isUlt ? "Moxie" : "AP"}</div>
                             <div>${descText}</div>`;
        return `
            <button class="skill-card ${isUlt ? "ult" : ""}" data-card-id="${cardId}" data-tooltip="${escapeAttr(cardTooltip)}" ${usable ? "" : "disabled"}>
              <span class="skill-cost-badge">${card.cost} ${isUlt ? "Moxie" : "AP"}</span>
              <div class="skill-top">
                <div class="skill-avt">${getCardAvatar(card)}</div>
                <div class="skill-title-wrap">
                  <div class="skill-name">${card.name}</div>
                  <div class="skill-badges">
                    <span class="skill-badge ${typeCls}">${card.type}</span>
                    <span class="skill-badge target">${formatTargetBadge(card.target)}</span>
                  </div>
                </div>
              </div>
              <div class="skill-desc">${descText}</div>
            </button>
          `;
      })
      .join("");

    cardsGrid.querySelectorAll("[data-card-id]").forEach((btn) => {
      btn.addEventListener("click", () =>
        playPlayerCard(state.selectedAllyIndex, btn.dataset.cardId),
      );
    });
  }

  updateUnreadLogTracking(state.logs);
  renderLogs(state.logs);
}

// ==========================================
// BẢNG CHỌN NHÂN VẬT TRƯỚC KHI VÀO TRẬN
// ==========================================
function buildRosterTooltip(tpl) {
  const passive = tpl.passive ? PASSIVES[tpl.passive] : null;
  const skillLines = [...(tpl.cards || []), tpl.ultimate]
    .filter(Boolean)
    .map((cid) => {
      const c = CARDS[cid];
      if (!c) return "";
      const isUlt = c.costType === STATS.MOXIE;
      return `<div>• <b>${c.name}</b> (${c.cost} ${isUlt ? "Moxie" : "AP"}): ${describeCard(c)}</div>`;
    })
    .join("");

  return `
    <div class="tt-title">${ROSTER_AVATARS[tpl.id] || "🧙"} ${tpl.name}</div>
    <div class="tt-sub">${tpl.role} • ${tpl.playstyle} • ${tpl.damageGroup} - ${tpl.damageType}</div>
    ${
      passive
        ? `<div class="tt-divider"></div>
           <div class="tt-section-label">Nội tại: ${passive.name}</div>
           <div>${passive.description}</div>`
        : ""
    }
    <div class="tt-divider"></div>
    <div class="tt-section-label">Bộ kỹ năng</div>
    ${skillLines}
  `;
}

function pickRandomRecommendedTeam() {
  const validPresets = RECOMMENDED_TEAM_PRESETS.map((team) =>
    team.filter((id) => CHARACTERS[id]),
  ).filter((team) => team.length > 0);

  if (!validPresets.length) {
    return Object.keys(CHARACTERS).slice(0, MAX_SLOTS);
  }

  const currentKey = selectedTeamIds.join(",");
  const others = validPresets.filter((t) => t.join(",") !== currentKey);
  const pool = others.length > 0 ? others : validPresets;
  return [...pool[Math.floor(Math.random() * pool.length)]];
}

function renderTeamSelectModal() {
  tooltip.style.display = "none";

  const uniqueCounts = {};
  currentEnemyIds.forEach((id) => {
    uniqueCounts[id] = (uniqueCounts[id] || 0) + 1;
  });

  enemyPreviewList.innerHTML = Object.entries(uniqueCounts)
    .map(([eid, count]) => {
      const e = ENEMIES[eid];
      if (!e) return "";
      const avt = ROSTER_AVATARS[eid] || "👾";
      const weakHtml = (e.weaknesses || [])
        .map((w) => `<span class="weak-pill">Yếu: ${w}</span>`)
        .join("");
      return `
        <div class="enemy-chip ${e.tier === "BOSS" ? "boss" : ""}">
          <span>${avt} <b>${e.name}</b>${count > 1 ? ` ×${count}` : ""}</span>
          ${weakHtml}
        </div>
      `;
    })
    .join("");

  selectedTeamSlots.innerHTML = Array.from({ length: MAX_SLOTS })
    .map((_, slotIdx) => {
      const cid = selectedTeamIds[slotIdx];
      if (!cid || !CHARACTERS[cid]) {
        return `<div class="team-slot-box" data-slot-idx="${slotIdx}">Slot ${slotIdx + 1} (Trống)</div>`;
      }
      const c = CHARACTERS[cid];
      return `
        <div class="team-slot-box filled" draggable="true" data-slot-idx="${slotIdx}" data-char-id="${cid}" title="Kéo thả để đổi vị trí xuất trận">
          <div class="slot-unit-info">
            <span style="font-size:20px;">${ROSTER_AVATARS[cid] || "🧙"}</span>
            <div style="min-width:0;">
              <div class="slot-unit-name">${c.name}</div>
              <div style="font-size:10px;color:#94a3b8;">${c.damageType} • ${c.playstyle}</div>
            </div>
          </div>
          <span class="slot-remove-icon" data-remove-char="${cid}" title="Gỡ khỏi đội">✕</span>
        </div>
      `;
    })
    .join("");

  selectedTeamSlots.querySelectorAll("[data-remove-char]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const cid = btn.dataset.removeChar;
      selectedTeamIds = selectedTeamIds.filter((id) => id !== cid);
      renderTeamSelectModal();
    });
  });

  selectedTeamSlots.querySelectorAll(".team-slot-box").forEach((slotEl) => {
    const idx = Number(slotEl.dataset.slotIdx);

    if (slotEl.classList.contains("filled")) {
      slotEl.addEventListener("dragstart", (e) => {
        draggedSlotIdx = idx;
        slotEl.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });

      slotEl.addEventListener("dragend", () => {
        draggedSlotIdx = null;
        slotEl.classList.remove("dragging");
        selectedTeamSlots
          .querySelectorAll(".drag-over")
          .forEach((el) => el.classList.remove("drag-over"));
      });
    }

    slotEl.addEventListener("dragover", (e) => {
      if (draggedSlotIdx === null || draggedSlotIdx === idx) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      slotEl.classList.add("drag-over");
    });

    slotEl.addEventListener("dragleave", () => {
      slotEl.classList.remove("drag-over");
    });

    slotEl.addEventListener("drop", (e) => {
      e.preventDefault();
      slotEl.classList.remove("drag-over");
      if (draggedSlotIdx === null || draggedSlotIdx === idx) return;

      const [moved] = selectedTeamIds.splice(draggedSlotIdx, 1);
      const targetIdx = Math.min(idx, selectedTeamIds.length);
      selectedTeamIds.splice(targetIdx, 0, moved);
      draggedSlotIdx = null;
      renderTeamSelectModal();
    });
  });

  rosterGrid.innerHTML = Object.values(CHARACTERS)
    .map((c) => {
      const orderIdx = selectedTeamIds.indexOf(c.id);
      const isSelected = orderIdx !== -1;
      const elemCls = ELEM_CLASS_MAP[c.damageType] || "";
      const avt = ROSTER_AVATARS[c.id] || "🧙";
      const s = c.baseStats || {};

      return `
        <button class="roster-card ${isSelected ? "selected" : ""}" data-pick-char="${c.id}" data-tooltip="${escapeAttr(buildRosterTooltip(c))}">
          ${isSelected ? `<span class="roster-order-badge">#${orderIdx + 1}</span>` : ""}
          <div class="roster-top">
            <div class="avatar ally" style="cursor:pointer;">${avt}</div>
            <div class="roster-meta">
              <div class="roster-name">${c.name}</div>
              <div class="roster-role">${c.role} • ${c.playstyle}</div>
            </div>
          </div>
          <div class="roster-badges">
            <span class="elem-badge ${elemCls}">${c.damageType}</span>
            <span class="elem-badge">${c.damageGroup}</span>
          </div>
          <div class="roster-stats">
            <span>HP<b>${s[STATS.HP] || 0}</b></span>
            <span>ATK<b>${s[STATS.ATK] || 0}</b></span>
            <span>DEF<b>${s[STATS.DEF] || 0}</b></span>
            <span>Moxie<b>${s[STATS.MAX_MOXIE] || 8}</b></span>
          </div>
        </button>
      `;
    })
    .join("");

  rosterGrid.querySelectorAll("[data-pick-char]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.pickChar;
      if (selectedTeamIds.includes(cid)) {
        selectedTeamIds = selectedTeamIds.filter((id) => id !== cid);
      } else if (selectedTeamIds.length < MAX_SLOTS) {
        selectedTeamIds.push(cid);
      }
      renderTeamSelectModal();
    });
  });

  teamCountBadge.textContent = `${selectedTeamIds.length} / ${MAX_SLOTS}`;
  teamCountBadge.classList.toggle("full", selectedTeamIds.length === MAX_SLOTS);
  btnStartBattle.disabled = selectedTeamIds.length === 0;
}

function openTeamSelectModal(rerollEnemies = false) {
  if (rerollEnemies) {
    currentEnemyIds = generateRandomEnemyWave();
  }
  if (battleState.allies.length > 0) {
    selectedTeamIds = battleState.allies.map((a) => a.templateId);
  }
  if (resultModalTimer) {
    clearTimeout(resultModalTimer);
    resultModalTimer = null;
  }
  resultModalBackdrop.classList.remove("open");
  charModalBackdrop.classList.remove("open");
  logDrawer.classList.remove("open");
  renderTeamSelectModal();
  teamModalBackdrop.classList.add("open");
}

// ==========================================
// CÁC MODAL KHÁC & SỰ KIỆN
// ==========================================
function closeLogAndMarkRead() {
  logDrawer.classList.remove("open");
  unreadLogCount = 0;
  renderLogs(battleState.logs);
}

btnToggleLog.addEventListener("click", () => {
  if (logDrawer.classList.contains("open")) {
    closeLogAndMarkRead();
  } else {
    logDrawer.classList.add("open");
    renderLogs(battleState.logs);
  }
});

btnCloseLog.addEventListener("click", closeLogAndMarkRead);

resultBanner.addEventListener("click", () => {
  if (battleState.phase === "VICTORY" || battleState.phase === "DEFEAT") {
    openResultModal(battleState);
  }
});

document.addEventListener("mouseover", (e) => {
  const target = e.target.closest("[data-tooltip]");
  if (target && !target.contains(e.relatedTarget)) {
    tooltip.innerHTML = target.getAttribute("data-tooltip");
    tooltip.style.display = "block";
  }
});

document.addEventListener("mousemove", (e) => {
  if (tooltip.style.display === "block") {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + tooltip.offsetWidth > window.innerWidth - 10) {
      x = e.clientX - tooltip.offsetWidth - pad;
    }
    if (y + tooltip.offsetHeight > window.innerHeight - 10) {
      y = e.clientY - tooltip.offsetHeight - pad;
    }
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }
});

document.addEventListener("mouseout", (e) => {
  const target = e.target.closest("[data-tooltip]");
  if (target && !target.contains(e.relatedTarget)) {
    tooltip.style.display = "none";
  }
});

function formatStatRow(label, unit, statKey, isPercent = false) {
  const base = Math.round(unit.baseStats[statKey] || 0);
  const effective = Math.round(getEffectiveStat(unit, statKey));
  const delta = effective - base;
  const suffix = isPercent ? "%" : "";

  let deltaHtml = "";
  if (delta > 0) {
    deltaHtml = ` <span class="stat-delta-pos">(+${delta}${suffix})</span>`;
  } else if (delta < 0) {
    deltaHtml = ` <span class="stat-delta-neg">(${delta}${suffix})</span>`;
  }

  return `<div class="stat-row">
            <span class="stat-key">${label}</span>
            <span><b>${effective}${suffix}</b>${deltaHtml}</span>
          </div>`;
}

function openCharModal(ally) {
  if (!ally) return;
  tooltip.style.display = "none";
  charModalTitle.textContent = `${ally.avatar} ${ally.name} — ${ally.role} (${ally.playstyle})`;

  const statsHtml = `
    <div>
      <div class="modal-section-title">Chỉ số hiện tại</div>
      <div class="stats-grid">
        <div class="stat-row"><span class="stat-key">HP</span><span><b>${ally.currentHp}/${ally.maxHp}</b></span></div>
        <div class="stat-row"><span class="stat-key">Moxie</span><span><b>${ally.moxie}/${ally.maxMoxie}</b></span></div>
        ${formatStatRow("ATK", ally, STATS.ATK)}
        ${formatStatRow("DEF", ally, STATS.DEF)}
        ${formatStatRow("Crit Rate", ally, STATS.CRIT_RATE, true)}
        ${formatStatRow("Crit DMG", ally, STATS.CRIT_DMG, true)}
        ${formatStatRow("DMG Dealt", ally, STATS.DMG_DEALT, true)}
        ${formatStatRow("DMG Reduction", ally, STATS.DMG_REDUCTION, true)}
        ${formatStatRow("Heal Bonus", ally, STATS.HEAL_BONUS, true)}
        ${formatStatRow("Shield Bonus", ally, STATS.SHIELD_BONUS, true)}
        ${formatStatRow("DEF Pen", ally, STATS.DEF_PEN, true)}
        ${formatStatRow("RES Pen", ally, STATS.RES_PEN, true)}
      </div>
    </div>
  `;

  const passiveHtml = `
    <div>
      <div class="modal-section-title">Nội tại</div>
      <div class="char-passive-box">
        ${buildPassiveTooltip(ally)}
      </div>
    </div>
  `;

  const allEffects = [];
  if (ally.shield > 0) {
    allEffects.push(
      `<div class="tt-effect-item">${buildShieldTooltip(ally)}</div>`,
    );
  }
  for (const b of ally.buffs) {
    allEffects.push(
      `<div class="tt-effect-item eff-buff">${buildBuffTooltip(b)}</div>`,
    );
  }
  for (const d of ally.debuffs) {
    allEffects.push(
      `<div class="tt-effect-item eff-debuff">${buildDebuffTooltip(d)}</div>`,
    );
  }

  const effectsHtml = `
    <div>
      <div class="modal-section-title">Toàn bộ Buff / Debuff đang có (${allEffects.length})</div>
      <div class="modal-effects-list">
        ${allEffects.length ? allEffects.join("") : `<div class="modal-empty">Không có hiệu ứng nào.</div>`}
      </div>
    </div>
  `;

  charModalBody.innerHTML = statsHtml + passiveHtml + effectsHtml;
  charModalBackdrop.classList.add("open");
}

function openResultModal(state, isLivePreview = false) {
  const isWin = state.phase === "VICTORY";
  const aliveCount = state.allies.filter((a) => !a.isDead).length;

  if (isLivePreview) {
    resultModal.className = "result-modal";
    resultModalTitle.textContent = "📊 THỐNG KÊ HIỆN TẠI";
    resultModalSub.textContent = `Hiệp ${state.round} • Sống sót: ${aliveCount}/${state.allies.length}`;
    btnResultReplay.style.display = "none";
    btnResultTeam.style.display = "none";
    btnResultClose.textContent = "Đóng";
  } else {
    resultModal.className = `result-modal ${isWin ? "win" : "lose"}`;
    resultModalTitle.textContent = isWin ? "🏆 CHIẾN THẮNG!" : "💀 THẤT BẠI!";
    resultModalSub.textContent = isWin
      ? `Bạn đã hạ gục toàn bộ kẻ địch sau ${state.round} hiệp • Sống sót: ${aliveCount}/${state.allies.length}`
      : `Toàn bộ đội hình đã gục ngã ở hiệp ${state.round}`;
    btnResultReplay.style.display = "";
    btnResultTeam.style.display = "";
    btnResultClose.textContent = "Xem lại sân đấu";
  }

  const allies = state.allies;
  const getStat = (u, key) => Math.round(u?.matchStats?.[key] || 0);

  const topDmg = [...allies].sort(
    (a, b) => getStat(b, "damageDealt") - getStat(a, "damageDealt"),
  )[0];
  const topTank = [...allies].sort(
    (a, b) => getStat(b, "damageTaken") - getStat(a, "damageTaken"),
  )[0];
  const topSup = [...allies].sort(
    (a, b) => getStat(b, "healShield") - getStat(a, "healShield"),
  )[0];

  const maxDmg = Math.max(1, ...allies.map((a) => getStat(a, "damageDealt")));
  const maxTank = Math.max(1, ...allies.map((a) => getStat(a, "damageTaken")));
  const maxSup = Math.max(1, ...allies.map((a) => getStat(a, "healShield")));

  const fmt = (n) => n.toLocaleString("vi-VN");

  const mvpHtml = `
    <div class="mvp-grid">
      <div class="mvp-card dmg">
        <div class="mvp-label">⚔️ Sát thương cao nhất</div>
        <div class="mvp-unit"><span>${topDmg?.avatar || "—"}</span><span>${topDmg?.name || "—"}</span></div>
        <div class="mvp-value">${fmt(getStat(topDmg, "damageDealt"))}</div>
      </div>
      <div class="mvp-card tank">
        <div class="mvp-label">🛡️ Chống chịu nhiều nhất</div>
        <div class="mvp-unit"><span>${topTank?.avatar || "—"}</span><span>${topTank?.name || "—"}</span></div>
        <div class="mvp-value">${fmt(getStat(topTank, "damageTaken"))}</div>
      </div>
      <div class="mvp-card support">
        <div class="mvp-label">💚 Hồi phục / Khiên nhiều nhất</div>
        <div class="mvp-unit"><span>${topSup?.avatar || "—"}</span><span>${topSup?.name || "—"}</span></div>
        <div class="mvp-value">${fmt(getStat(topSup, "healShield"))}</div>
      </div>
    </div>
  `;

  const rowsHtml = allies
    .map((a) => {
      const dmg = getStat(a, "damageDealt");
      const tank = getStat(a, "damageTaken");
      const sup = getStat(a, "healShield");
      return `
        <tr>
          <td><b>${a.avatar} ${a.name}</b> ${a.isDead ? '<span style="color:#f87171;font-size:11px;">(Gục)</span>' : ""}</td>
          <td>
            <b>${fmt(dmg)}</b>
            <div class="summary-bar-bg"><div class="summary-bar-fill dmg" style="width:${Math.round((dmg / maxDmg) * 100)}%"></div></div>
          </td>
          <td>
            <b>${fmt(tank)}</b>
            <div class="summary-bar-bg"><div class="summary-bar-fill tank" style="width:${Math.round((tank / maxTank) * 100)}%"></div></div>
          </td>
          <td>
            <b>${fmt(sup)}</b>
            <div class="summary-bar-bg"><div class="summary-bar-fill support" style="width:${Math.round((sup / maxSup) * 100)}%"></div></div>
          </td>
        </tr>
      `;
    })
    .join("");

  resultModalBody.innerHTML = `
    ${mvpHtml}
    <div>
      <div class="modal-section-title">Bảng thống kê chi tiết đội hình</div>
      <table class="summary-table">
        <thead>
          <tr>
            <th>Nhân vật</th>
            <th>Sát thương gây ra</th>
            <th>Chống chịu</th>
            <th>Hồi phục / Khiên</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  resultModalBackdrop.classList.add("open");
}

function startNewMatch(rerollEnemies = false) {
  if (selectedTeamIds.length === 0) {
    openTeamSelectModal(false);
    return;
  }
  if (rerollEnemies) {
    currentEnemyIds = generateRandomEnemyWave();
  }
  if (resultModalTimer) {
    clearTimeout(resultModalTimer);
    resultModalTimer = null;
  }
  hasShownResultModal = false;
  teamModalBackdrop.classList.remove("open");
  resultModalBackdrop.classList.remove("open");
  charModalBackdrop.classList.remove("open");
  logDrawer.classList.remove("open");

  lastRenderedAllyId = null;
  dyingStartMap.clear();
  hiddenDeadIds.clear();
  prevLogCount = 0;
  prevTopLog = null;
  unreadLogCount = 0;

  initBattle({
    allyIds: [...selectedTeamIds],
    enemyIds: [...currentEnemyIds],
    onChange: render,
  });
}

alliesList.addEventListener("click", (e) => {
  const avt = e.target.closest("[data-inspect-ally]");
  if (avt) {
    e.stopPropagation();
    const idx = Number(avt.dataset.inspectAlly);
    openCharModal(battleState.allies[idx]);
  }
});

btnCloseCharModal.addEventListener("click", () => {
  charModalBackdrop.classList.remove("open");
});
charModalBackdrop.addEventListener("click", (e) => {
  if (e.target === charModalBackdrop) {
    charModalBackdrop.classList.remove("open");
  }
});

btnResultReplay.addEventListener("click", () => startNewMatch(true));
btnResultTeam.addEventListener("click", () => openTeamSelectModal(true));
btnResultClose.addEventListener("click", () => {
  resultModalBackdrop.classList.remove("open");
});
resultModalBackdrop.addEventListener("click", (e) => {
  if (e.target === resultModalBackdrop) {
    resultModalBackdrop.classList.remove("open");
  }
});

btnTeamClear.addEventListener("click", () => {
  selectedTeamIds = [];
  renderTeamSelectModal();
});
btnTeamAuto.addEventListener("click", () => {
  selectedTeamIds = pickRandomRecommendedTeam();
  renderTeamSelectModal();
});
btnStartBattle.addEventListener("click", () => startNewMatch(false));

btnEndTurn.addEventListener("click", endPlayerTurn);
btnLiveStats.addEventListener("click", () =>
  openResultModal(battleState, true),
);
btnReset.addEventListener("click", () => openTeamSelectModal(true));
btnPrevAlly.addEventListener("click", () => cycleAlly(-1));
btnNextAlly.addEventListener("click", () => cycleAlly(1));

openTeamSelectModal(false);