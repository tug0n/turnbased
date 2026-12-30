import {
  CHARACTERS,
  CARDS,
  PASSIVES,
  STIGMATA,
  RELICS,
  ORBS,
  CHAR_AVATARS,
} from "./char/char.js";
import { STATS, EFFECT_TYPES, OPS, TRIGGERS } from "./constants.js";
import { DAMAGE_TYPES, CARD_ICONS } from "./info.js";

const charListEl = document.getElementById("char-list");
const charDetailEl = document.getElementById("char-detail");
const rosterCountEl = document.getElementById("roster-count");

const ELEM_CLASS_MAP = {
  [DAMAGE_TYPES.FIRE]: "elem-fire",
  [DAMAGE_TYPES.ICE]: "elem-ice",
  [DAMAGE_TYPES.LIGHTNING]: "elem-lightning",
  [DAMAGE_TYPES.SPIRIT]: "elem-spirit",
  [DAMAGE_TYPES.PHYSICAL]: "elem-physical",
  [DAMAGE_TYPES.INTELLECT]: "elem-intellect",
};

function normalizeDamageMultiplier(multiplier = 0) {
  return multiplier > 20 ? multiplier / 100 : multiplier;
}

function formatDamageMultiplierPercent(multiplier = 0) {
  return Math.round(normalizeDamageMultiplier(multiplier) * 100);
}

const STAT_LABELS = {
  [STATS.HP]: { name: "HP", pct: false },
  [STATS.ATK]: { name: "ATK", pct: false },
  [STATS.DEF]: { name: "DEF", pct: false },
  [STATS.CRIT_RATE]: { name: "Crit Rate", pct: true },
  [STATS.CRIT_DMG]: { name: "Crit DMG", pct: true },
  [STATS.MAX_MOXIE]: { name: "Max Moxie", pct: false },
  [STATS.DMG_DEALT]: { name: "DMG Dealt", pct: true },
  [STATS.DMG_REDUCTION]: { name: "DMG Reduction", pct: true },
  [STATS.ELEMENTAL_DMG]: { name: "Elemental DMG", pct: true },
  [STATS.REALITY_DMG]: { name: "Reality DMG", pct: true },
  [STATS.HEAL_BONUS]: { name: "Heal Bonus", pct: true },
  [STATS.SHIELD_BONUS]: { name: "Shield Bonus", pct: true },
  [STATS.DMG_TAKEN]: { name: "DMG Taken", pct: true },
  [STATS.DEF_PEN]: { name: "DEF Pen", pct: true },
  [STATS.RES_PEN]: { name: "RES Pen", pct: true },
};

// Đội hình đề cử cho từng nhân vật (đã đồng bộ với char.js)
const RECOMMENDED_TEAMS = {
  char_01: [
    {
      name: "Đội Hình Lôi – Hỏa Chí Mạng",
      tag: "Hypercarry DPS",
      members: ["char_01", "char_05", "char_04", "char_02"],
      note: "Nhà tiên tri buff DMG Dealt + tăng ST nhận vào (+15% DMG Dealt toàn đội từ Vết Thánh Tiên Tri), Hỏa Thuật Sĩ buff Crit Rate/Crit DMG giúp Chiến binh Lôi dồn sát thương nổ Crit liên tục và nhanh chóng đầy 5 tầng Dấu Lôi.",
    },
    {
      name: "Đội Hình Khống Chế Nguyên Tố",
      tag: "An toàn • Giải khống",
      members: ["char_01", "char_03", "char_04", "char_07"],
      note: "Chiến binh Băng đóng băng ngắt lượt Boss và kích hoạt Cộng Hưởng Băng (+20% DMG Dealt), kết hợp Pháp Sư Lôi tạo Khiên dày, giải khống toàn đội, gắn Tê hỗ trợ Dấu Lôi và buff thêm +20% DMG Dealt cho Chiến binh Lôi.",
    },
  ],
  char_02: [
    {
      name: "Đội Hình Chúc Phúc Bất Tử",
      tag: "Trụ giao tranh",
      members: ["char_02", "char_04", "char_03", "char_01"],
      note: "Chiến binh Lá tạo Khiên cộng dồn được lên Nhà tiên tri (khi Nhà tiên tri dùng Taunt) và duy trì Chúc Phúc Rừng Già để cả đội nhận hồi máu cuối hiệp + 30% Crit DMG.",
    },
    {
      name: "Đội Hình Xoay Ult Liên Tục",
      tag: "Moxie thấp",
      members: ["char_02", "char_06", "char_05", "char_03"],
      note: "Mốc 6 Moxie thấp giúp Chiến binh Lá quay Ultimate nhanh, liên tục kích hoạt đòn theo sau 150% ATK (Bounce) và hồi Moxie cho Chiến binh Phong.",
    },
  ],
  char_03: [
    {
      name: "Đội Hình Cộng Hưởng Băng",
      tag: "Kiểm soát & Buff",
      members: ["char_03", "char_04", "char_05", "char_02"],
      note: "Nhà tiên tri và Hỏa Thuật Sĩ cung cấp nhiều loại buff khác nhau giúp toàn đội luôn đạt >= 2 buff để kích hoạt Cộng Hưởng Băng (+20% DMG Dealt) và Vết Thánh Băng (+40% Crit DMG).",
    },
    {
      name: "Đội Hình Đóng Băng Truy Phong",
      tag: "Combo Ultimate",
      members: ["char_03", "char_06", "char_01", "char_02"],
      note: "Chiến binh Băng quay Ult 6 Moxie nhanh nhờ hồi Moxie khi đánh địch bị Đóng Băng, kích hoạt nội tại Truy Phong của Chiến binh Phong cực đều đặn.",
    },
  ],
  char_04: [
    {
      name: "Đội Hình Bảo Kê Siêu Phá Giáp",
      tag: "Taunt + Trí Sách Tồn",
      members: ["char_04", "char_02", "char_01", "char_05"],
      note: "Nhà tiên tri bật Taunt hứng đòn đơn, cộng dồn khiên từ bản thân và Chiến binh Lá để tích tối đa 40 tầng Trí Sách Tồn (+40% Crit DMG toàn đội), kết hợp +15% DMG Dealt toàn đội và debuff +24% DMG Taken giúp Lôi & Hỏa sốc sát thương cực mạnh.",
    },
    {
      name: "Đội Hình Toàn Diện Đa Hệ",
      tag: "Tận dụng Vết Thánh",
      members: ["char_04", "char_03", "char_05", "char_02"],
      note: "Khai thác triệt để buff +15% DMG Dealt toàn đội từ Vết Thánh Tiên Tri kết hợp +15% DMG Dealt từ Lời Tiên Tri, phù hợp với cả chủ lực Nguyên tố lẫn Siêu thực.",
    },
  ],
  char_05: [
    {
      name: "Đội Hình Hỏa Nộ Nổ Crit",
      tag: "Tích 12 tầng cực nhanh",
      members: ["char_05", "char_06", "char_03", "char_02"],
      note: "Chiến binh Phong và Chiến binh Băng có tỉ lệ Crit cao + đánh đa mục tiêu/đánh theo sau giúp Hỏa Thuật Sĩ tích nhanh 12 tầng Hỏa Nộ, xả Ult (chỉ tốn 5 Moxie) vừa buff team vừa gây tối đa 600% ATK đơn mục tiêu (50% ATK/tầng).",
    },
    {
      name: "Đội Hình Hỏa – Lôi Song Sát",
      tag: "Dồn Boss nhanh",
      members: ["char_05", "char_01", "char_04", "char_02"],
      note: "Hỏa Thuật Sĩ đóng vai trò Hybrid: với mốc 5 Moxie cực nhanh, xả Ult sớm để buff +15% Crit Rate, +30% Crit DMG và +18% DMG Dealt (Tinh cầu) cho Chiến binh Lôi trước khi Lôi tung Thiên Lôi Giáng Thế.",
    },
  ],
  char_06: [
    {
      name: "Đội Hình Truy Phong Spam Ult",
      tag: "Đánh theo sau • Bounce",
      members: ["char_06", "char_08", "char_03", "char_07"],
      note: "Cả 3 đồng đội đều có mốc 5–6 Moxie thấp, xả Ult liên tục để Chiến binh Phong kích hoạt đủ 2 lần Truy Phong (+36% Crit Rate, +48% Crit DMG & 2 phát Bounce 150% ATK) cùng hồi Moxie từ Tinh Cầu Phong. Kết hợp Xạ Công Thần gắn Ngắm Bắn (+20% DMG Dealt cho đòn Bounce) + buff Crit DMG/ATK và Pháp Sư Lôi bảo kê Khiên + giải khống toàn đội.",
    },
    {
      name: "Đội Hình Xuyên Giáp Sốc Sát Thương",
      tag: "Khắc Boss giáp dày",
      members: ["char_06", "char_04", "char_05", "char_02"],
      note: "Kết hợp DEF Pen (15%) & RES Pen (12%) của Chiến binh Phong với +15% DMG Dealt toàn đội & debuff +24% DMG Taken của Nhà tiên tri và buff Crit từ Hỏa Thuật Sĩ để xuyên thủng các Boss giáp dày như Cự Nhân Titan.",
    },
  ],
  char_07: [
    {
      name: "Đội Hình Thuần Lôi – Hỏa Khiên Cứng",
      tag: "Buff Lôi • Bảo kê",
      members: ["char_07", "char_01", "char_05", "char_04"],
      note: "Pháp Sư Lôi gắn Tê bằng Skill 1 giúp Chiến binh Lôi tích Dấu Lôi nhanh hơn, đồng thời buff +20% DMG Dealt cho Lôi và +15% Crit DMG khi có Khiên. Kết hợp Khiên cộng dồn của Nhà tiên tri và buff Crit từ Hỏa Thuật Sĩ tạo đội hình công thủ toàn diện.",
    },
    {
      name: "Đội Hình Truy Phong – Lôi Thuẫn Giải Khống",
      tag: "Chống Khống Chế • Spam Ult",
      members: ["char_07", "char_06", "char_05", "char_03"],
      note: "Khắc chế cực mạnh các Boss chuyên Đóng Băng nhờ Nghịch Lý và Ultimate 5 Moxie giải khống toàn đội. Mốc 5 Moxie thấp của Pháp Sư Lôi và Hỏa Thuật Sĩ giúp liên tục kích hoạt Truy Phong cho Chiến binh Phong.",
    },
  ],
  char_08: [
    {
      name: "Đội Hình Bounce Vật Lý – Xạ Công Thần",
      tag: "Chuyên Bounce • Sốc ST",
      members: ["char_08", "char_06", "char_04", "char_02"],
      note: "Xạ Công Thần gắn Ngắm Bắn (+20% DMG Dealt cho đòn Bounce), kích hoạt Tinh Cầu (+24% Crit DMG toàn đội) và xả Ult buff +15% ATK toàn đội đồng thời kích Truy Phong cho Chiến binh Phong. Cả Ultimate lẫn đòn theo sau của Chiến binh Phong đều được hưởng trọn buff Bounce.",
    },
    {
      name: "Đội Hình Lôi – Xạ Công Thần Bảo Kê",
      tag: "Bounce • Khiên & Trị Liệu",
      members: ["char_08", "char_01", "char_07", "char_04"],
      note: "Skill 2 của Xạ Công Thần tăng +10% trị liệu & khiên nhận vào giúp Pháp Sư Lôi và Nhà tiên tri dựng khiên cực dày, đồng thời Ngắm Bắn và buff ATK khuếch đại sát thương nảy từ Ultimate Thiên Lôi Giáng Thế của Chiến binh Lôi.",
    },
  ],
  char_09: [
    {
      name: "Đội Hình Hộ Mệnh Truy Phong",
      tag: "Đấu Sĩ • Xuyên Kháng",
      members: ["char_09", "char_06", "char_08", "char_07"],
      note: "Phụ Hộ Giả gắn Hộ Mệnh Chỉ (+12% RES Pen cho Chiến binh Phong & Xạ Công Thần), giúp Chiến binh Phong (Đấu Sĩ) nhận thêm +24% Crit DMG và +10% DMG Reduction ngay trước khi tung Ultimate. Dễ dàng đạt >= 4 Buff để kích hoạt thêm +18% DMG Dealt từ Tinh Cầu.",
    },
    {
      name: "Đội Hình Băng Hỏa Đa Buff",
      tag: "Xuyên Giáp • >= 4 Buff",
      members: ["char_09", "char_03", "char_05", "char_02"],
      note: "Cả Chiến binh Băng (Nguyên tố - Đấu Sĩ) và Hỏa Thuật Sĩ (Nguyên tố) đều hưởng +15% DEF Pen từ Hộ Mệnh Chỉ, trong đó Chiến binh Băng nhận thêm +24% Crit DMG khi xả Ult. Đội hình rải rất nhiều loại buff giúp kích hoạt đồng thời Cộng Hưởng Băng và Tinh Cầu Phụ Hộ Giả.",
    },
  ],
  char_10: [
    {
      name: "Đội Hình Đếm Án",
      tag: "Dồn debuff • Sát thủ",
      members: ["char_10", "char_04", "char_01", "char_03"],
      note: "Nhà tiên tri tăng sát thương nhận vào, Chiến binh Lôi gắn Tê và Chiến binh Băng có thể Đóng Băng mục tiêu. Mật Ảnh tận dụng số debuff để tăng tối đa 40% DMG Dealt.",
    },
    {
      name: "Đội Hình Mật Ảnh Bền Bỉ",
      tag: "Debuff • Bảo kê",
      members: ["char_10", "char_04", "char_07", "char_02"],
      note: "Nhà tiên tri và Pháp Sư Lôi bổ sung debuff cùng khiên/giải khống chế; Chiến binh Lá duy trì hồi máu và khiên để Mật Ảnh có thời gian dồn debuff lên mục tiêu.",
    },
  ],
  char_11: [
    {
      name: "Đội Hình Hỏa Luân DOT",
      tag: "DOT thuần • No-Crit",
      members: ["char_11", "char_05", "char_04", "char_02"],
      note: "Hỏa Thuật Sĩ rải Thiêu đốt hỗ trợ nhồi tầng, Nhà tiên tri tăng sát thương nhận vào và hút đòn, Chiến binh Lá bảo kê để Hỏa Luân Diệt tích tầng và kích nổ.",
    },
  ],
};

function computeFullStats(tpl) {
  const base = {
    [STATS.HP]: 0,
    [STATS.ATK]: 0,
    [STATS.DEF]: 0,
    [STATS.CRIT_RATE]: 0,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 8,
    [STATS.DMG_DEALT]: 0,
    [STATS.DMG_REDUCTION]: 0,
    [STATS.ELEMENTAL_DMG]: 0,
    [STATS.REALITY_DMG]: 0,
    [STATS.HEAL_BONUS]: 0,
    [STATS.SHIELD_BONUS]: 0,
    ...tpl.baseStats,
  };

  const total = { ...base };

  const orb = tpl.orb ? ORBS[tpl.orb] : null;
  if (orb) {
    if (orb.baseStats) {
      for (const [k, v] of Object.entries(orb.baseStats)) {
        total[k] = (total[k] || 0) + v;
      }
    }
    if (orb.bonusStat && orb.bonusStat.condition?.role === tpl.role) {
      if (orb.bonusStat.op === OPS.PERCENT) {
        total[orb.bonusStat.stat] = Math.round(
          (total[orb.bonusStat.stat] || 0) * (1 + orb.bonusStat.value / 100),
        );
      } else {
        total[orb.bonusStat.stat] =
          (total[orb.bonusStat.stat] || 0) + orb.bonusStat.value;
      }
    }
  }

  const relic = tpl.relics ? RELICS[tpl.relics] : null;
  if (relic?.effects) {
    for (const ef of relic.effects) {
      if (ef.op === OPS.ADD) {
        total[ef.stat] = (total[ef.stat] || 0) + ef.value;
      } else if (ef.op === OPS.PERCENT) {
        total[ef.stat] = Math.round(
          (total[ef.stat] || 0) * (1 + ef.value / 100),
        );
      }
    }
  }

  const stigma = tpl.stigmata ? STIGMATA[tpl.stigmata] : null;
  if (stigma?.effects) {
    for (const ef of stigma.effects) {
      if (ef.trigger === TRIGGERS.ALWAYS) {
        const cond = ef.condition || {};
        const matchGroup =
          !cond.damageGroup || cond.damageGroup === tpl.damageGroup;
        const matchType =
          !cond.damageType || cond.damageType === tpl.damageType;
        if (matchGroup && matchType && ef.op === OPS.ADD) {
          total[ef.stat] = (total[ef.stat] || 0) + ef.value;
        }
      }
    }
  }

  return { base, total };
}

function formatStatName(statKey) {
  return STAT_LABELS[statKey]?.name || statKey;
}

function formatTarget(target) {
  const map = {
    SINGLE: "Đơn mục tiêu",
    MASS: "Diện rộng",
    SELF: "Bản thân",
    ALL_ALLIES: "Toàn đội",
  };
  return map[target] || target;
}

function describeCardFull(card) {
  const parts = [];

  const effectParts = (card.effects || []).map((ef) => {
    if (ef.type === EFFECT_TYPES.HEAL) {
      const pct = Math.round((ef.multiplier || 0) * 100);
      const stat = ef.scaleStat?.toUpperCase() || "HP";
      return ef.trigger === TRIGGERS.TURN_END
        ? `Gắn [${ef.name}]: cuối mỗi hiệp hồi ${pct}% ${stat} trong ${ef.duration} hiệp`
        : `${ef.name}: hồi ${pct}% ${stat}`;
    }
    if (ef.type === EFFECT_TYPES.SHIELD) {
      return `${ef.name}: tạo Khiên bằng ${Math.round((ef.multiplier || 0) * 100)}% ${ef.scaleStat?.toUpperCase() || "DEF"} trong ${ef.duration || 2} hiệp`;
    }
    if (ef.type === EFFECT_TYPES.STAT_UP) {
      if (ef.isTaunt || ef.id === "taunt") {
        const extra =
          ef.stat && ef.value !== undefined
            ? ` và tăng +${ef.value}% ${formatStatName(ef.stat)}`
            : "";
        return `Nhận [${ef.name}] (thu hút đòn đơn của địch${extra}) trong ${ef.duration} hiệp`;
      }
      if (ef.healReceivedBonus || ef.shieldReceivedBonus) {
        return `Tăng +${ef.healReceivedBonus || 0}% trị liệu nhận vào và +${ef.shieldReceivedBonus || 0}% giá trị khiên nhận vào cho toàn đội trong ${ef.duration} hiệp`;
      }
      if (ef.multiStats) {
        const parts = Object.entries(ef.multiStats)
          .map(([k, v]) => `+${v}% ${formatStatName(k)}`)
          .join(" và ");
        return `Tăng ${parts} cho bản thân trong ${ef.duration} hiệp`;
      }
      if (ef.groupStatBonus) {
        return `Nhận [${ef.name}] trong ${ef.duration} hiệp (đồng minh Nguyên tố tăng +15% DEF Pen; đồng minh Siêu thực tăng +12% RES Pen)`;
      }
      if (!ef.stat || ef.value === undefined) {
        return `Nhận [${ef.name}] trong ${ef.duration} hiệp`;
      }
      const unitStr =
        ef.op === OPS.PERCENT || STAT_LABELS[ef.stat]?.pct ? "%" : "";
      const condNote = ef.targetCondition
        ? ` cho đồng minh thuộc [${[...(ef.targetCondition.damageTypes || []), ...(ef.targetCondition.roles || [])].join(" / ")}]`
        : "";
      return `Tăng +${ef.value}${unitStr} ${formatStatName(ef.stat)}${condNote} trong ${ef.duration} hiệp`;
    }
    if (ef.type === EFFECT_TYPES.STAT_DOWN) {
      if (ef.bounceBonusStat) {
        return `Gắn [${ef.name}] trong ${ef.duration} hiệp (kẻ địch chịu thêm +${ef.bounceBonusValue}% ${formatStatName(ef.bounceBonusStat)} từ các đòn Bounce Attack)`;
      }
      if (ef.ownerBonusStat) {
        return `Gắn [${ef.name}] trong ${ef.duration} hiệp (bản thân tăng +${ef.ownerBonusValue}% ${formatStatName(ef.ownerBonusStat)} khi tấn công mục tiêu này)`;
      }
      if (!ef.stat || ef.value === undefined) {
        return `Gắn [${ef.name}] trong ${ef.duration} hiệp`;
      }
      const unitStr =
        ef.op === OPS.PERCENT || STAT_LABELS[ef.stat]?.pct ? "%" : "";
      if (ef.stat === STATS.DMG_TAKEN) {
        return `Tăng +${ef.value}${unitStr} sát thương nhận vào lên mục tiêu trong ${ef.duration} hiệp`;
      }
      return `Giảm -${ef.value}${unitStr} ${formatStatName(ef.stat)} trong ${ef.duration} hiệp`;
    }
    if (ef.type === EFFECT_TYPES.CONTROL) {
      return `Gắn [${ef.name}] trong ${ef.duration} hiệp (mất lượt hành động)`;
    }
    if (ef.type === EFFECT_TYPES.DOT) {
      const stacks = ef.stacksToApply || 1;
      const stackText = stacks > 1 ? `${stacks} tầng ` : "";
      const capText = ef.maxStacksPerTarget
        ? ` (tối đa ${ef.maxStacksPerTarget} tầng)`
        : "";
      return `Gắn ${stackText}[${ef.name}] gây ${formatDamageMultiplierPercent(ef.multiplier)}% ATK vào cuối mỗi hiệp trong ${ef.duration} hiệp${capText}`;
    }
    if (ef.type === EFFECT_TYPES.CLEANSE) {
      return `Xóa ${ef.count || 1} debuff${ef.prioritizeControl ? " (ưu tiên hiệu ứng Khống chế)" : " ngẫu nhiên"}`;
    }
    if (ef.type === EFFECT_TYPES.BOUNCE_DAMAGE) {
      return `Gây ${ef.count} lần sát thương nảy ngẫu nhiên (${formatDamageMultiplierPercent(ef.multiplier)}% ATK/lần)`;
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
    effectParts.unshift(`Nhận ngay +${card.gainStack.amount} tầng ${sName}`);
  }
  if (card.onCritGainStack) {
    effectParts.push(
      `Nếu nổ Chí mạng, nhận thêm +${card.onCritGainStack.amount} tầng Hỏa Nộ`,
    );
  }
  if (card.consumeStackBonusDamage) {
    const pct = formatDamageMultiplierPercent(
      card.consumeStackBonusDamage.multiplierPerStack,
    );
    effectParts.push(
      `Tiêu hao toàn bộ tầng Hỏa Nộ để bắn thêm 1 đòn đơn mục tiêu gây ${pct}% ATK × số tầng`,
    );
  }
  if (card.detonateDot) {
    const bonus = card.detonateDot.bonusMultiplier || 0;
    const bonusText = bonus > 0 ? `+${bonus}% ATK/tầng, ` : "";
    effectParts.push(
      `Kích nổ toàn bộ tầng Thiêu đốt trên mục tiêu (${bonusText}giảm ${card.detonateDot.reduceDurationBy || 1} hiệp)`,
    );
  }
  if (card.perTargetDotMultiplier) {
    effectParts.push(
      `Gây ${card.perTargetDotMultiplier.multiplierPerStack}% ATK sát thương DOT × số tầng Thiêu đốt trên mỗi mục tiêu (tối đa ${card.perTargetDotMultiplier.maxStacksCounted || 20} tầng)`,
    );
  }

  const targetCountNote =
    card.targetCount === 3 ? " (mục tiêu giữa và 2 kẻ địch liền kề)" : "";
  const dotNoCritNote =
    card.isDotDamage || card.noCrit ? " (sát thương DOT, không Crit)" : "";
  const dmgText = card.multiplier
    ? `Gây ${formatDamageMultiplierPercent(card.multiplier)}% ATK sát thương${targetCountNote}${card.isDotDamage ? " DOT (không Crit)" : ""}`
    : null;

  if (card.applyEffectsBeforeDamage) {
    if (effectParts.length) parts.push(...effectParts);
    if (dmgText) parts.push(dmgText);
  } else {
    if (dmgText) parts.push(dmgText);
    if (effectParts.length) parts.push(...effectParts);
  }

  if (!card.multiplier && targetCountNote) {
    parts.push(`Áp dụng lên tối đa 3 kẻ địch${targetCountNote}`);
  }
  if (!card.multiplier && card.perTargetDotMultiplier && dotNoCritNote) {
    parts.push("Không thể Chí mạng");
  }

  return parts.length ? parts.join(". ") + "." : "—";
}

function summarizeRelicTotals(relic) {
  if (!relic?.effects?.length) return "";
  const sums = {};
  for (const ef of relic.effects) {
    const key = ef.stat;
    sums[key] = (sums[key] || 0) + ef.value;
  }
  return Object.entries(sums)
    .map(([k, v]) => {
      const isPct = STAT_LABELS[k]?.pct;
      return `+${v}${isPct ? "%" : ""} ${formatStatName(k)}`;
    })
    .join(" • ");
}

let activeCharId = Object.keys(CHARACTERS)[0];

function renderList() {
  const chars = Object.values(CHARACTERS);
  rosterCountEl.textContent = chars.length;

  charListEl.innerHTML = chars
    .map((c) => {
      const isActive = c.id === activeCharId;
      const elemCls = ELEM_CLASS_MAP[c.damageType] || "";
      const avt = CHAR_AVATARS[c.id] || "🧙";
      return `
        <button class="char-item ${isActive ? "active" : ""}" data-select-char="${c.id}">
          <div class="avatar">${avt}</div>
          <div class="char-item-info">
            <div class="char-item-name">${c.name}</div>
            <div class="char-item-meta">${c.role} • ${c.playstyle}</div>
            <div class="badges-row">
              <span class="elem-badge ${elemCls}">${c.damageType}</span>
              <span class="elem-badge">${c.damageGroup}</span>
            </div>
          </div>
        </button>
      `;
    })
    .join("");

  charListEl.querySelectorAll("[data-select-char]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCharId = btn.dataset.selectChar;
      renderAll();
    });
  });
}

function renderDetail() {
  const c = CHARACTERS[activeCharId];
  if (!c) return;

  const avt = CHAR_AVATARS[c.id] || "🧙";
  const elemCls = ELEM_CLASS_MAP[c.damageType] || "";
  const { base, total } = computeFullStats(c);
  const passive = c.passive ? PASSIVES[c.passive] : null;
  const stigma = c.stigmata ? STIGMATA[c.stigmata] : null;
  const relic = c.relics ? RELICS[c.relics] : null;
  const orb = c.orb ? ORBS[c.orb] : null;

  // 1. Các chỉ số hiển thị (đã bổ sung STATS.DMG_DEALT để hiện +15% DMG Dealt từ Vết Thánh Tiên Tri)
  const statOrder = [
    STATS.HP,
    STATS.ATK,
    STATS.DEF,
    STATS.MAX_MOXIE,
    STATS.CRIT_RATE,
    STATS.CRIT_DMG,
    STATS.DMG_DEALT,
    STATS.ELEMENTAL_DMG,
    STATS.REALITY_DMG,
    STATS.DMG_REDUCTION,
    STATS.HEAL_BONUS,
    STATS.SHIELD_BONUS,
  ].filter(
    (k) =>
      [
        STATS.HP,
        STATS.ATK,
        STATS.DEF,
        STATS.MAX_MOXIE,
        STATS.CRIT_RATE,
        STATS.CRIT_DMG,
      ].includes(k) || (total[k] || 0) > 0,
  );

  const statsHtml = statOrder
    .map((k) => {
      const meta = STAT_LABELS[k] || { name: k, pct: false };
      const suf = meta.pct ? "%" : "";
      const bVal = base[k] || 0;
      const tVal = total[k] || 0;
      const diff = tVal - bVal;
      return `
        <div class="stat-box">
          <div class="stat-label">${meta.name}</div>
          <div class="stat-val">${tVal}${suf}</div>
          <div class="stat-breakdown">
            Gốc: ${bVal}${suf}${diff > 0 ? ` <span class="stat-bonus">(+${diff}${suf})</span>` : ""}
          </div>
        </div>
      `;
    })
    .join("");

  // 2. Bộ 4 kỹ năng
  const skillIds = [
    ...(c.cards || []).map((id, idx) => ({
      id,
      label: `Kỹ năng ${idx + 1}`,
      isUlt: false,
    })),
    ...(c.ultimate ? [{ id: c.ultimate, label: "Ultimate", isUlt: true }] : []),
  ];

  const skillsHtml = skillIds
    .map(({ id, label, isUlt }) => {
      const card = CARDS[id];
      if (!card) return "";
      const icon = isUlt ? CARD_ICONS.Ultimate : CARD_ICONS[card.type] || "🃏";
      const typeCls = `type-${String(card.type || "attack").toLowerCase()}`;
      return `
        <div class="skill-box ${isUlt ? "ult" : ""}">
          <div class="skill-head">
            <div class="skill-title-group">
              <div class="skill-icon">${icon}</div>
              <div>
                <div class="skill-name">${card.name}</div>
                <div class="skill-slot-label">${label}</div>
              </div>
            </div>
            <span class="cost-pill">${card.cost} ${isUlt ? "Moxie" : "AP"}</span>
          </div>
          <div class="skill-tags">
            <span class="skill-tag ${typeCls}">${card.type}</span>
            <span class="skill-tag target">${formatTarget(card.target)}</span>
          </div>
          <div class="skill-desc">${describeCardFull(card)}</div>
        </div>
      `;
    })
    .join("");

  // 3. Trang bị: Vết thánh, Thánh tích, Tinh cầu
  const relicLinesHtml = (relic?.effects || [])
    .map((ef) => {
      const isPct = STAT_LABELS[ef.stat]?.pct || ef.op === OPS.PERCENT;
      return `<div class="equip-line"><span>${ef.name}</span><b>+${ef.value}${isPct ? "%" : ""} ${formatStatName(ef.stat)}</b></div>`;
    })
    .join("");

  const orbBaseLinesHtml = orb?.baseStats
    ? Object.entries(orb.baseStats)
        .map(
          ([k, v]) =>
            `<div class="equip-line"><span>${formatStatName(k)}</span><b>+${v}</b></div>`,
        )
        .join("")
    : "";

  const orbBonusHtml = orb?.bonusStat
    ? `<div class="equip-line"><span>Bonus (${orb.bonusStat.condition?.role || "Vai trò"})</span><b>+${orb.bonusStat.value}${orb.bonusStat.op === OPS.PERCENT || STAT_LABELS[orb.bonusStat.stat]?.pct ? "%" : ""} ${formatStatName(orb.bonusStat.stat)}</b></div>`
    : "";

  // 4. Đội hình đề cử
  const recTeams = RECOMMENDED_TEAMS[c.id] || [];
  const teamsHtml = recTeams.length
    ? recTeams
        .map((team) => {
          const validMembers = team.members.filter((mid) => CHARACTERS[mid]);
          const membersHtml = validMembers
            .map((mid) => {
              const m = CHARACTERS[mid];
              return `
                <button class="team-member-chip ${mid === c.id ? "current" : ""}" data-jump-char="${mid}" title="Xem thông tin ${m.name}">
                  <span style="font-size:20px;">${CHAR_AVATARS[mid] || "🧙"}</span>
                  <div style="min-width:0;">
                    <div class="team-member-name">${m.name}</div>
                    <div class="team-member-sub">${m.damageType} • ${m.playstyle}</div>
                  </div>
                </button>
              `;
            })
            .join("");

          return `
            <div class="team-rec-card">
              <div class="team-rec-head">
                <div class="team-rec-name">🛡️ ${team.name}</div>
                <span class="team-rec-tag">${team.tag}</span>
              </div>
              <div class="team-members-row">${membersHtml}</div>
              <div class="team-rec-note">${team.note}</div>
            </div>
          `;
        })
        .join("")
    : `<div style="color:#64748b;font-size:13px;">Chưa có đội hình đề cử cho nhân vật này.</div>`;

  charDetailEl.innerHTML = `
    <div class="panel">
      <div class="hero-header">
        <div class="hero-left">
          <div class="avatar lg">${avt}</div>
          <div>
            <div class="hero-name">${c.name}</div>
            <div class="hero-sub">Vai trò: <b>${c.role}</b> • Chức năng: <b>${c.playstyle}</b></div>
            <div class="badges-row">
              <span class="elem-badge ${elemCls}">${c.damageType}</span>
              <span class="elem-badge">${c.damageGroup}</span>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-top:14px;">
        <div class="panel-title">📊 Chỉ số tổng hợp (Gốc + Trang bị)</div>
        <div class="stats-grid">${statsHtml}</div>
      </div>

      ${
        passive
          ? `<div style="margin-top:14px;">
               <div class="panel-title">📖 Nội tại</div>
               <div class="passive-box">
                 <div class="passive-name">${passive.name}</div>
                 <div class="passive-desc">${passive.description}</div>
               </div>
             </div>`
          : ""
      }
    </div>

    <div class="panel">
      <div class="panel-title">⚔️ Bộ kỹ năng</div>
      <div class="skills-grid">${skillsHtml}</div>
    </div>

    <div class="panel">
      <div class="panel-title">💎 Trang bị (Vết thánh • Thánh tích • Tinh cầu)</div>
      <div class="equip-grid">
        <div class="equip-card stigma">
          <div class="equip-type">🔮 Vết thánh</div>
          <div class="equip-name">${stigma?.name || "Chưa trang bị"}</div>
          <div class="equip-desc">${stigma?.description || "—"}</div>
        </div>

        <div class="equip-card relic">
          <div class="equip-type">🏺 Thánh tích (5 nhánh)</div>
          <div class="equip-name">${relic?.id || "Chưa trang bị"}</div>
          <div class="equip-list">${relicLinesHtml || "—"}</div>
          ${relic ? `<div class="equip-total">Tổng: ${summarizeRelicTotals(relic)}</div>` : ""}
        </div>

        <div class="equip-card orb">
          <div class="equip-type">🌐 Tinh cầu</div>
          <div class="equip-name">${orb?.name || "Chưa trang bị"}</div>
          <div class="equip-list">
            ${orbBaseLinesHtml}
            ${orbBonusHtml}
          </div>
          <div class="equip-desc">${orb?.description || "—"}</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">👥 Đội hình đề cử (Click vào đồng đội để xem chi tiết)</div>
      <div class="teams-list">${teamsHtml}</div>
    </div>
  `;

  charDetailEl.querySelectorAll("[data-jump-char]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCharId = btn.dataset.jumpChar;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderAll() {
  renderList();
  renderDetail();
}

renderAll();