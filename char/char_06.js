import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_06 = {
  id: "char_06",
  name: "Chiến binh Phong",
  role: ROLES.FIGHTER,
  damageGroup: DAMAGE_GROUPS.REALITY,
  damageType: DAMAGE_TYPES.PHYSICAL,
  playstyle: PLAYSTYLES.DPS,

  baseStats: {
    [STATS.HP]: 2520,
    [STATS.ATK]: 455,
    [STATS.DEF]: 260,
    [STATS.CRIT_RATE]: 30,
    [STATS.CRIT_DMG]: 145,
    [STATS.MAX_MOXIE]: 6,
  },

  cards: ["06_skill1", "06_skill2", "06_skill3"],
  ultimate: "06_ult",
  passive: "06_wind_chase",
  stigmata: "06_stigma1",
  relics: "06_relic1",
  orb: "06_orb1",
};

export const CARDS_06 = {
  "06_skill1": {
    id: "06_skill1",
    name: "Thanh Phong Tẩy Lễ",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "wind_cleanse_1",
        name: "Xóa Debuff",
        type: EFFECT_TYPES.CLEANSE,
        count: 1,
      },
      {
        id: "wind_self_heal",
        name: "Hồi Phục",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP,
        multiplier: 0.5, // Hồi 50% HP bản thân
      },
    ],
  },
  "06_skill2": {
    id: "06_skill2",
    name: "Giả Chiến",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "MASS", // Gắn lên toàn bộ kẻ địch, không gây sát thương
    effects: [
      {
        id: "mock_battle",
        name: "Giả Chiến",
        type: EFFECT_TYPES.STAT_DOWN,
        ownerBonusStat: STATS.DMG_DEALT,
        ownerBonusValue: 30, // Chỉ Chiến binh Phong đánh vào được +30% dmgDealt
        duration: 2,
      },
    ],
  },
  "06_skill3": {
    id: "06_skill3",
    name: "Phong Trảm",
    type: "Attack",
    costType: STATS.AP,
    cost: 2,
    target: "SINGLE",
    multiplier: 350, // 350% ATK
    effects: [],
  },
  "06_ult": {
    id: "06_ult",
    name: "Cuồng Phong Loạn Vũ",
    type: "Attack",
    costType: STATS.MOXIE,
    cost: 6,
    target: "MASS",
    effects: [
      {
        id: "wind_bounce",
        name: "Cuồng Phong",
        type: EFFECT_TYPES.BOUNCE_DAMAGE,
        multiplier: 125, // 125% ATK mỗi hit
        count: 5, // 5 lần ngẫu nhiên
      },
    ],
  },
};

export const PASSIVES_06 = {
  "06_wind_chase": {
    id: "06_wind_chase",
    name: "Truy Phong Liên Kích",
    description:
      "Khi đồng minh khác thi triển Ultimate, Chiến binh Phong tăng 18% Crit Rate và 24% Crit DMG trong 2 hiệp (tối đa 2 tầng, đếm lượt độc lập), sau đó gây 150% ATK (Bounce) lên 1 kẻ địch ngẫu nhiên (tối đa 2 lần/hiệp).",
    effects: [
      {
        id: "wind_chase_crit_rate",
        name: "Truy Phong (Crit Rate)",
        trigger: "ON_OTHER_ALLY_ULTIMATE",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 18,
        op: OPS.ADD,
        duration: 2,
        maxStacks: 2,
        independentStacks: true,
        maxTriggersPerRound: 2,
      },
      {
        id: "wind_chase_crit_dmg",
        name: "Truy Phong (Crit DMG)",
        trigger: "ON_OTHER_ALLY_ULTIMATE",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 24,
        op: OPS.ADD,
        duration: 2,
        maxStacks: 2,
        independentStacks: true,
        followUpBounceMultiplier: 150, // 150% ATK Bounce sau khi nhận đủ 2 buff
        maxTriggersPerRound: 2,
      },
    ],
  },
};

export const STIGMATA_06 = {
  "06_stigma1": {
    id: "06_stigma1",
    name: "Vết Thánh Cuồng Phong",
    description:
      "Nhân vật hệ Siêu thực - Vật lý tăng 20% realityDmg. Khi bản thân gây Bounce damage, đòn đó tăng 40% Crit DMG.",
    effects: [
      {
        name: "Tăng sát thương hệ",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.REALITY,
          damageType: DAMAGE_TYPES.PHYSICAL,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.REALITY_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Phong Bạo Chí Mạng",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { onBounce: true },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 40,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_06 = {
  "06_relic1": {
    id: "06_relic1",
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
        stat: STATS.ATK,
        value: 40,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 4",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ATK,
        value: 40,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ATK,
        value: 40,
        op: OPS.ADD,
      },
    ], // Tổng: +24% Crit Rate, +120 ATK
  },
};

export const ORBS_06 = {
  "06_orb1": {
    id: "06_orb1",
    name: "Tinh Cầu Phong",
    baseStats: {
      [STATS.HP]: 500,
      [STATS.ATK]: 120,
      [STATS.DEF]: 65,
    },
    bonusStat: {
      condition: { role: ROLES.FIGHTER },
      stat: STATS.CRIT_DMG,
      value: 24,
      op: OPS.ADD,
    },
    description:
      "Khi đồng minh khác dùng Ultimate, hồi 1 Moxie (1 lần/hiệp). Dùng kỹ năng Mass Debuff tăng 12% RES Pen trong 2 hiệp; dùng Mass Attack tăng 15% DEF Pen trong 2 hiệp (áp dụng trước khi thi triển).",
    effects: [
      {
        id: "orb06_ally_ult_moxie",
        name: "Hồi Moxie Phong",
        trigger: "ON_OTHER_ALLY_ULTIMATE",
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
        oncePerRound: true,
      },
      {
        id: "orb06_res_pen",
        name: "Xuyên Kháng Phong",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Debuff", cardTarget: "MASS" },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.RES_PEN,
        value: 12,
        op: OPS.ADD,
        duration: 2,
      },
      {
        id: "orb06_def_pen",
        name: "Xuyên Giáp Phong",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Attack", cardTarget: "MASS" },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DEF_PEN,
        value: 15,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
};
