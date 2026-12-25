import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_03 = {
  id: "char_03",
  name: "Chiến binh Băng",
  role: ROLES.FIGHTER,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.ICE,
  playstyle: PLAYSTYLES.SUB_DPS,

  baseStats: {
    [STATS.HP]: 2900,
    [STATS.ATK]: 410,
    [STATS.DEF]: 310,
    [STATS.CRIT_RATE]: 25,
    [STATS.CRIT_DMG]: 160,
    [STATS.MAX_MOXIE]: 6,
  },

  cards: ["03_skill1", "03_skill2", "03_skill3"],
  ultimate: "03_ult",
  passive: "03_frost_tactics",
  stigmata: "03_stigma1",
  relics: "03_relic1",
  orb: "03_orb1",
};

export const CARDS_03 = {
  "03_skill1": {
    id: "03_skill1",
    name: "Băng Trảm",
    type: "Attack",
    costType: STATS.AP,
    cost: 2,
    target: "MASS",
    multiplier: 125, // 125% ATK lên toàn kẻ địch
    effects: [],
  },
  "03_skill2": {
    id: "03_skill2",
    name: "Thanh Tẩy Băng Giá",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "ice_cleanse_1",
        name: "Xóa Debuff",
        type: EFFECT_TYPES.CLEANSE,
        count: 1, // Xóa 1 debuff trên bản thân
      },
      {
        id: "ice_crit_up_20",
        name: "Tăng Crit Rate",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.CRIT_RATE,
        value: 15,
        op: OPS.ADD,
      },
    ],
  },
  "03_skill3": {
    id: "03_skill3",
    name: "Giáp Sương Mù",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "ice_dmg_red_20",
        name: "Giảm Sát Thương",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.DMG_REDUCTION,
        value: 15,
        op: OPS.ADD,
      },
    ],
  },
  "03_ult": {
    id: "03_ult",
    name: "Kỷ Băng Hà",
    type: "Debuff",
    costType: STATS.MOXIE,
    cost: 6,
    target: "MASS",
    multiplier: 125, // 125% ATK toàn kẻ địch
    applyEffectsBeforeDamage: true, // Cờ báo cho engine gắn Đóng băng TRƯỚC khi tính sát thương
    effects: [
      {
        id: "freeze",
        name: "Đóng Băng",
        type: EFFECT_TYPES.CONTROL,
        duration: 1, // Mất lượt hành động 1 hiệp, vẫn nhận Moxie
      },
    ],
  },
};

export const PASSIVES_03 = {
  "03_frost_tactics": {
    id: "03_frost_tactics",
    name: "Chiến Thuật Băng Giá",
    description:
      "Khi Chiến binh Băng tấn công kẻ địch có debuff Đóng Băng, hồi 1 Moxie cho bản thân (1 lần/hiệp). Khi đồng minh có ít nhất 2 loại Buff, tăng 20% dmgDealt trong 2 hiệp (tính độc lập từng người).",
    effects: [
      {
        id: "frost_moxie_regen",
        name: "Hồi Moxie Băng",
        trigger: TRIGGERS.ON_ATTACK,
        condition: { debuffId: "freeze" },
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
        oncePerRound: true,
      },
      {
        id: "frost_ally_dmg_up",
        name: "Cộng Hưởng Băng",
        trigger: TRIGGERS.ON_ACTION,
        condition: { allyMinBuffs: 2 },
        target: "QUALIFIED_ALLIES", // Kiểm tra độc lập từng đồng minh có >= 2 loại buff
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 20,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
};

export const STIGMATA_03 = {
  "03_stigma1": {
    id: "03_stigma1",
    name: "Vết Thánh Băng",
    description:
      "Nhân vật hệ Nguyên tố - Băng tăng 20% elementalDmg. Khi tấn công nếu bản thân có ít nhất 2 buff thì tăng 40% critDmg cho đòn đánh.",
    effects: [
      {
        name: "Tăng sát thương hệ",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.ELEMENTAL,
          damageType: DAMAGE_TYPES.ICE,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ELEMENTAL_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Tăng Crit DMG",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { selfMinBuffs: 2 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 40,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_03 = {
  "03_relic1": {
    id: "03_relic1",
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
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ATK,
        value: 40,
        op: OPS.ADD,
      },
    ], // Tổng: +24% Crit Rate, +40% Crit DMG, +40 ATK
  },
};

export const ORBS_03 = {
  "03_orb1": {
    id: "03_orb1",
    name: "Tinh Cầu Băng",
    baseStats: {
      [STATS.HP]: 605,
      [STATS.ATK]: 95,
      [STATS.DEF]: 60,
    },
    bonusStat: {
      condition: { role: ROLES.FIGHTER },
      stat: STATS.ATK,
      value: 15,
      op: OPS.PERCENT, // Tăng 15% ATK
    },
    description:
      "Khi dùng kỹ năng Buff, tăng 10% critRate cho bản thân trong 2 hiệp (tối đa 2 tầng, đếm lượt riêng). Khi dùng Ultimate loại Debuff, tăng 18% dmgDealt cho toàn đội trong 2 hiệp.",
    effects: [
      {
        id: "orb03_crit_stack",
        name: "Tập Trung Băng",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Buff" },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 10,
        op: OPS.ADD,
        duration: 2,
        maxStacks: 2,
        independentStacks: true,
      },
      {
        id: "orb03_ult_team_dmg",
        name: "Hàn Khí Cộng Hưởng",
        trigger: TRIGGERS.AFTER_ULTIMATE,
        condition: { cardType: "Debuff" },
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
