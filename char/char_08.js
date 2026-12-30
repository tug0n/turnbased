import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_08 = {
  id: "char_08",
  name: "Xạ Công Thần",
  role: ROLES.MARKSMAN,
  damageGroup: DAMAGE_GROUPS.REALITY,
  damageType: DAMAGE_TYPES.PHYSICAL,
  playstyle: PLAYSTYLES.SUB_DPS,

  baseStats: {
    [STATS.HP]: 2570,
    [STATS.ATK]: 435,
    [STATS.DEF]: 290,
    [STATS.CRIT_RATE]: 30,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 5,
  },

  cards: ["08_skill1", "08_skill2", "08_skill3"],
  ultimate: "08_ult",
  passive: "08_divine_marksman",
  stigmata: "08_stigma1",
  relics: "08_relic1",
  orb: "08_orb1",
};

export const CARDS_08 = {
  "08_skill1": {
    id: "08_skill1",
    name: "Ngắm Bắn",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "MASS",
    effects: [
      {
        id: "aim_mark",
        name: "Ngắm Bắn",
        type: EFFECT_TYPES.STAT_DOWN,
        bounceBonusStat: STATS.DMG_DEALT,
        bounceBonusValue: 20, // Kẻ địch chịu thêm +20% dmgDealt bởi các đòn Bounce Attack
        duration: 2,
      },
    ],
  },
  "08_skill2": {
    id: "08_skill2",
    name: "Tiếp Tế Chiến Trường",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "archer_sustain_up",
        name: "Tăng Trị Liệu & Khiên",
        type: EFFECT_TYPES.STAT_UP,
        healReceivedBonus: 10, // +10% trị liệu nhận vào
        shieldReceivedBonus: 10, // +10% giá trị khiên nhận vào (gộp chung 1 buff)
        duration: 2, 
      },
    ],
  },
  "08_skill3": {
    id: "08_skill3",
    name: "Liên Tiễn Xuyên Tâm",
    type: "Attack",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 150, // 125% ATK lên mục tiêu chỉ định (tính là Bounce Attack)
    isBounceAttack: true,
    freeApWithStack: "bullseyed", // Có Bách Phát Bách Trúng -> 0 AP, vẫn hồi 1 Moxie
    effects: [
      {
        id: "archer_bounce_hit",
        name: "Mũi Tên Nảy",
        type: EFFECT_TYPES.BOUNCE_DAMAGE,
        multiplier: 150, // +125% ATK lên 1 kẻ địch ngẫu nhiên
        count: 1,
      },
    ],
  },
  "08_ult": {
    id: "08_ult",
    name: "Bách Phát Bách Trúng",
    type: "Buff",
    costType: STATS.MOXIE,
    cost: 5,
    target: "SELF",
    gainStack: { id: "bullseyed", amount: 2 }, // Nhận 2 stack (tối đa 2)
    effects: [
      {
        id: "archer_cleanse_1",
        name: "Xóa Debuff",
        type: EFFECT_TYPES.CLEANSE,
        count: 1,
      },
    ],
  },
};

export const PASSIVES_08 = {
  "08_divine_marksman": {
    id: "08_divine_marksman",
    name: "Thần Tiễn Bách Trúng",
    description:
      "Sau khi dùng Ultimate, toàn đội tăng ATK bằng 15% ATK của Xạ Công Thần trong 2 hiệp. Mỗi lần tiêu hao 1 tầng Bách Phát Bách Trúng, tăng vĩnh viễn 4% Crit Rate cho bản thân (tối đa 6 tầng).",
    effects: [
      {
        id: "archer_ult_team_atk",
        name: "Khích Lệ Thần Tiễn",
        trigger: TRIGGERS.AFTER_ULTIMATE,
        target: "ALL_ALLIES",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ATK,
        scaleCasterStat: STATS.ATK,
        scaleMultiplier: 0.15, // +15% ATK của Xạ Công Thần
        op: OPS.ADD,
        duration: 2,
      },
      {
        id: "archer_perm_crit_rate",
        name: "Tập Trung Thần Tiễn",
        trigger: "ON_CONSUME_SPECIAL_STACK",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 4,
        op: OPS.ADD,
        noExpiry: true, // Vĩnh viễn đến hết trận
        maxStacks: 6, // Tối đa 6 tầng (+24% Crit Rate)
      },
    ],
  },
};

export const STIGMATA_08 = {
  "08_stigma1": {
    id: "08_stigma1",
    name: "Vết Thánh Thần Cung",
    description:
      "Nhân vật hệ Siêu thực - Vật lý tăng 20% realityDmg. Khi bản thân hồi từ 3 Moxie trở lên trong 1 hiệp, bản thân tăng 25% dmgDealt trong 2 hiệp.",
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
        id: "stigma08_moxie_dmg",
        name: "Xung Năng Thần Cung",
        trigger: "ON_MOXIE_GAIN_THRESHOLD",
        condition: { minMoxieInRound: 3 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 25,
        op: OPS.ADD,
        duration: 2,
        oncePerRound: true,
      },
    ],
  },
};

export const RELICS_08 = {
  "08_relic1": {
    id: "08_relic1",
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
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
    ], // Tổng: +24% Crit Rate, +80 ATK, +20% Crit DMG
  },
};

export const ORBS_08 = {
  "08_orb1": {
    id: "08_orb1",
    name: "Tinh Cầu Thần Cung",
    baseStats: {
      [STATS.HP]: 620,
      [STATS.ATK]: 105,
      [STATS.DEF]: 60,
    },
    bonusStat: {
      condition: { role: ROLES.MARKSMAN },
      stat: STATS.CRIT_RATE,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Khi vào trận hồi 1 Moxie. Khi bản thân hoặc đồng minh thực hiện Bounce Attack, toàn đội tăng 12% Crit DMG trong 2 hiệp (tối đa 2 tầng, mỗi tầng đếm lượt riêng).",
    effects: [
      {
        id: "orb08_start_moxie",
        name: "Hồi Moxie Đầu Trận",
        trigger: TRIGGERS.BATTLE_START,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "orb08_bounce_crit_dmg",
        name: "Cộng Hưởng Nảy Tiễn",
        trigger: "ON_ANY_ALLY_BOUNCE",
        target: "ALL_ALLIES",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 12,
        op: OPS.ADD,
        duration: 2,
        maxStacks: 2,
        independentStacks: true,
      },
    ],
  },
};
