import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_11 = {
  id: "char_11",
  name: "Hỏa Luân Diệt",
  role: ROLES.MAGE,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.FIRE,
  playstyle: PLAYSTYLES.DPS,
  noCrit: true,
  isPureDotDps: true,

  baseStats: {
    [STATS.HP]: 2600,
    [STATS.ATK]: 500,
    [STATS.DEF]: 300,
    [STATS.CRIT_RATE]: 0,
    [STATS.CRIT_DMG]: 100,
    [STATS.MAX_MOXIE]: 8,
  },

  cards: ["11_skill1", "11_skill2", "11_skill3"],
  ultimate: "11_ult",
  passive: "11_ember_residue",
  stigmata: "11_stigma1",
  relics: "11_relic1",
  orb: "11_orb1",
};

export const CARDS_11 = {
  "11_skill1": {
    id: "11_skill1",
    name: "Tro Tàn Xoáy",
    type: "Debuff",
    costType: STATS.AP,
    cost: 2,
    target: "SINGLE",
    effects: [
      {
        id: "burn",
        name: "Thiêu đốt",
        type: EFFECT_TYPES.DOT,
        duration: 2,
        multiplier: 25,
        stacksToApply: 4,
        maxStacksPerTarget: 20,
        stackableDot: true,
      },
    ],
  },
  "11_skill2": {
    id: "11_skill2",
    name: "Bão Thiêu",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "MASS",
    targetCount: 3,
    effects: [
      {
        id: "burn",
        name: "Thiêu đốt",
        type: EFFECT_TYPES.DOT,
        duration: 2,
        multiplier: 25,
        stacksToApply: 1,
        maxStacksPerTarget: 20,
        stackableDot: true,
      },
    ],
  },
  "11_skill3": {
    id: "11_skill3",
    name: "Hỏa Kích Đoạn",
    type: "Attack",
    costType: STATS.AP,
    cost: 2,
    target: "SINGLE",
    multiplier: 50,
    isDotDamage: true,
    noCrit: true,
    detonateDot: {
      dotId: "burn",
      bonusMultiplier: 2,
      reduceDurationBy: 1,
    },
    effects: [],
  },
  "11_ult": {
    id: "11_ult",
    name: "Hỏa Luân Diệt Thế",
    type: "Attack",
    costType: STATS.MOXIE,
    cost: 8,
    target: "MASS",
    isDotDamage: true,
    noCrit: true,
    perTargetDotMultiplier: {
      dotId: "burn",
      multiplierPerStack: 50,
      maxStacksCounted: 20,
    },
    effects: [],
  },
};

export const PASSIVES_11 = {
  "11_ember_residue": {
    id: "11_ember_residue",
    name: "Tàn Dư Bùng Cháy",
    description:
      "Khi bản thân hoặc đồng minh gắn hiệu ứng DOT (Thiêu đốt, Tê hoặc các DOT khác), Hỏa Luân Diệt tăng 4% DMG Dealt trong 4 hiệp, cộng dồn tối đa 10 tầng (đếm lượt riêng).",
    effects: [
      {
        id: "11_ember_stack",
        name: "Tàn Dư Hỏa",
        trigger: "ON_ANY_DOT_APPLIED",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 4,
        op: OPS.ADD,
        duration: 4,
        maxStacks: 10,
        independentStacks: true,
      },
    ],
  },
};

export const STIGMATA_11 = {
  "11_stigma1": {
    id: "11_stigma1",
    name: "Vết Thánh Hỏa Luân",
    description:
      "Nhân vật hệ Nguyên tố - Hỏa tăng 20% Elemental DMG. Khi sử dụng kỹ năng Debuff, gắn thêm 1 stack Thiêu đốt trong 2 hiệp lên kẻ địch chính được chọn (tối đa 2 lần/hiệp).",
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
        id: "11_stigma_burn",
        name: "Hỏa Ấn Dư Nhiệt",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Debuff" },
        type: EFFECT_TYPES.DOT,
        dotId: "burn",
        duration: 2,
        multiplier: 25,
        stacksToApply: 1,
        maxStacksPerTarget: 20,
        stackableDot: true,
        maxTriggersPerRound: 2,
      },
    ],
  },
};

export const RELICS_11 = {
  "11_relic1": {
    id: "11_relic1",
    effects: [
      { name: "Nhánh 1", type: EFFECT_TYPES.STAT_UP, stat: STATS.ATK, value: 40, op: OPS.ADD },
      { name: "Nhánh 2", type: EFFECT_TYPES.STAT_UP, stat: STATS.ATK, value: 40, op: OPS.ADD },
      { name: "Nhánh 3", type: EFFECT_TYPES.STAT_UP, stat: STATS.ATK, value: 40, op: OPS.ADD },
      { name: "Nhánh 4", type: EFFECT_TYPES.STAT_UP, stat: STATS.DMG_DEALT, value: 8, op: OPS.ADD },
      { name: "Nhánh 5", type: EFFECT_TYPES.STAT_UP, stat: STATS.DMG_DEALT, value: 8, op: OPS.ADD },
    ],
  },
};

export const ORBS_11 = {
  "11_orb1": {
    id: "11_orb1",
    name: "Tinh Cầu Hỏa Luân",
    baseStats: {
      [STATS.HP]: 505,
      [STATS.ATK]: 125,
      [STATS.DEF]: 60,
    },
    bonusStat: {
      condition: { role: ROLES.MAGE },
      stat: STATS.ATK,
      value: 15,
      op: OPS.PERCENT,
    },
    description:
      "Đầu trận hồi 1 Moxie, sau khi dùng Ultimate hồi 1 Moxie. Nếu gây sát thương DOT lên kẻ địch có 1/3/5 stacks Thiêu đốt thì đòn đánh tăng 12/24/36% DMG Dealt.",
    effects: [
      {
        id: "11_orb_start_moxie",
        name: "Hồi Moxie Khai Trận",
        trigger: TRIGGERS.BATTLE_START,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "11_orb_ult_moxie",
        name: "Hồi Moxie Diệt Thế",
        trigger: TRIGGERS.AFTER_ULTIMATE,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "11_orb_dot_dmg_1",
        name: "Hỏa Luân Trợ Lực I",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { isDotDamage: true, targetMinDotStacks: { dotId: "burn", count: 1 } },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 12,
        op: OPS.ADD,
      },
      {
        id: "11_orb_dot_dmg_3",
        name: "Hỏa Luân Trợ Lực II",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { isDotDamage: true, targetMinDotStacks: { dotId: "burn", count: 3 } },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 24,
        op: OPS.ADD,
      },
      {
        id: "11_orb_dot_dmg_5",
        name: "Hỏa Luân Trợ Lực III",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { isDotDamage: true, targetMinDotStacks: { dotId: "burn", count: 5 } },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 36,
        op: OPS.ADD,
      },
    ],
  },
};