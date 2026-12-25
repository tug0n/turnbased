import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_05 = {
  id: "char_05",
  name: "Hỏa Thuật Sĩ",
  role: ROLES.MARKSMAN,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.FIRE,
  playstyle: PLAYSTYLES.HYBRID,

  baseStats: {
    [STATS.HP]: 2450,
    [STATS.ATK]: 460,
    [STATS.DEF]: 210,
    [STATS.CRIT_RATE]: 35,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 5,
  },

  cards: ["05_skill1", "05_skill2", "05_skill3"],
  ultimate: "05_ult",
  passive: "05_fire_fury",
  stigmata: "05_stigma1",
  relics: "05_relic1",
  orb: "05_orb1",
};

export const CARDS_05 = {
  "05_skill1": {
    id: "05_skill1",
    name: "Hỏa Tiễn",
    type: "Attack",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 175, // 175% ATK
    onCritGainStack: { id: "fire_fury", amount: 1 }, // Nổ Crit nhận thêm +1 tầng Hỏa Nộ
    effects: [],
  },
  "05_skill2": {
    id: "05_skill2",
    name: "Mưa Lửa",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "MASS",
    targetCount: 3,
    multiplier: 75, // 75% ATK lên toàn kẻ địch
    effects: [
      {
        id: "burn",
        name: "Thiêu Đốt",
        type: EFFECT_TYPES.DOT,
        duration: 2,
        multiplier: 25, // Cuối hiệp gây 25% ATK
      },
    ],
  },
  "05_skill3": {
    id: "05_skill3",
    name: "Tụ Hỏa",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    gainStack: { id: "fire_fury", amount: 2 }, // Nhận ngay 2 tầng Hỏa Nộ
    effects: [
      {
        id: "fire_atk_up_20",
        name: "Tăng ATK",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.ATK,
        value: 25,
        op: OPS.PERCENT,
      },
    ],
  },
  "05_ult": {
    id: "05_ult",
    name: "Phượng Hoàng Chúc Phúc",
    type: "Buff",
    costType: STATS.MOXIE,
    cost: 5,
    target: "ALL_ALLIES",
    consumeStackBonusDamage: {
      stackId: "fire_fury",
      multiplierPerStack: 50, // Tiêu hao toàn bộ Hỏa Nộ -> bắn đơn mục tiêu 50% ATK x số tầng (tối đa 600% ATK)
      target: "SINGLE_ENEMY",
    },
    effects: [
      {
        id: "phoenix_crit_rate_15",
        name: "Chúc Phúc Crit Rate",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.CRIT_RATE,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "phoenix_crit_dmg_30",
        name: "Chúc Phúc Crit DMG",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.CRIT_DMG,
        value: 30,
        op: OPS.ADD,
      },
    ],
  },
};

export const PASSIVES_05 = {
  "05_fire_fury": {
    id: "05_fire_fury",
    name: "Ngọn Lửa Cuồng Nộ",
    description:
      "Mỗi khi đồng minh bất kỳ (kể cả bản thân) dùng kỹ năng có nổ Chí mạng, Hỏa Thuật Sĩ nhận 1 tầng Hỏa Nộ (tối đa 12 tầng, tồn tại đến khi dùng Ultimate). Khi dùng Ultimate, tiêu hao toàn bộ Hỏa Nộ để gây thêm 50% ATK/tầng lên 1 kẻ địch.",
    effects: [
      {
        id: "fire_fury",
        name: "Hỏa Nộ",
        trigger: "ON_ALLY_CRIT", // Kích hoạt tối đa 1 lần/kỹ năng khi có ít nhất 1 hit Crit
        type: EFFECT_TYPES.STAT_UP,
        isSpecialStack: true, // Tầng tích lũy riêng, không hết hạn theo hiệp
        maxStacks: 12,
        duration: 99,
      },
    ],
  },
};

export const STIGMATA_05 = {
  "05_stigma1": {
    id: "05_stigma1",
    name: "Vết Thánh Viêm Hỏa",
    description:
      "Nhân vật hệ Nguyên tố - Hỏa tăng 20% elementalDmg. Khi tấn công kẻ địch mà Crit thành công, đòn đánh tăng 25% dmgDealt.",
    effects: [
      {
        name: "Tăng sát thương hệ",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.ELEMENTAL,
          damageType: DAMAGE_TYPES.FIRE,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ELEMENTAL_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Viêm Bạo",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { onCrit: true },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 25,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_05 = {
  "05_relic1": {
    id: "05_relic1",
    effects: [
      {
        name: "Nhánh 1",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 12,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 2",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 12,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 3",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 4",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 12,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ATK,
        value: 40,
        op: OPS.ADD,
      },
    ], // Tổng: +36% Crit Rate, +20% Crit DMG, +40 ATK
  },
};

export const ORBS_05 = {
  "05_orb1": {
    id: "05_orb1",
    name: "Tinh Cầu Hỏa",
    baseStats: {
      [STATS.HP]: 560,
      [STATS.ATK]: 105,
      [STATS.DEF]: 55,
    },
    bonusStat: {
      condition: { role: ROLES.MARKSMAN },
      stat: STATS.CRIT_DMG,
      value: 24,
      op: OPS.ADD,
    },
    description:
      "Sau khi dùng Ultimate, hồi 1 Moxie cho bản thân. Khi dùng Ultimate dạng Buff, toàn đội tăng 18% dmgDealt trong 2 hiệp (áp dụng trước khi Ultimate thi triển).",
    effects: [
      {
        id: "orb05_ult_moxie",
        name: "Hồi Moxie Hỏa",
        trigger: TRIGGERS.AFTER_ULTIMATE,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "orb05_ult_team_dmg",
        name: "Hỏa Diệm Khích Lệ",
        trigger: TRIGGERS.ON_ACTION,
        condition: { isUlt: true, cardType: "Buff" },
        target: "ALL_ALLIES",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 18,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
};
