import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_04 = {
  id: "char_04",
  name: "Nhà tiên tri",
  role: ROLES.SUPPORT,
  damageGroup: DAMAGE_GROUPS.REALITY,
  damageType: DAMAGE_TYPES.INTELLECT,
  playstyle: PLAYSTYLES.SUPPORT,

  baseStats: {
    [STATS.HP]: 3690,
    [STATS.ATK]: 200,
    [STATS.DEF]: 400,
    [STATS.CRIT_RATE]: 10,
    [STATS.CRIT_DMG]: 130,
    [STATS.MAX_MOXIE]: 7,
  },

  cards: ["04_skill1", "04_skill2", "04_skill3"],
  ultimate: "04_ult",
  passive: "04_oracle_insight",
  stigmata: "04_stigma1",
  relics: "04_relic1",
  orb: "04_orb1",
};

export const CARDS_04 = {
  "04_skill1": {
    id: "04_skill1",
    name: "Lời Tiên Tri",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "oracle_dmg_up_15",
        name: "Tăng Sát Thương",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
    ],
  },
  "04_skill2": {
    id: "04_skill2",
    name: "Kết Giới Tiên Tri",
    type: "Defense",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "oracle_shield",
        name: "Khiên Tiên Tri",
        type: EFFECT_TYPES.SHIELD,
        scaleStat: STATS.DEF,
        multiplier: 2.0, // 200% DEF
        duration: 2,
      },
    ],
  },
  "04_skill3": {
    id: "04_skill3",
    name: "Ấn Ký Sụp Đổ",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    effects: [
      {
        id: "dmg_taken_up_24",
        name: "Tăng ST Nhận Vào",
        type: EFFECT_TYPES.STAT_DOWN, // Debuff lên địch (engine tự cộng vào dmgTaken)
        duration: 2,
        stat: STATS.DMG_TAKEN,
        value: 24,
        op: OPS.ADD,
      },
    ],
  },
  "04_ult": {
    id: "04_ult",
    name: "Định Mệnh Quy Tụ",
    type: "Buff",
    costType: STATS.MOXIE,
    cost: 7,
    target: "SELF",
    effects: [
      {
        id: "taunt",
        name: "Taunt",
        type: EFFECT_TYPES.STAT_UP,
        isTaunt: true, // Hút đòn SINGLE & độc quyền 1 người/thời điểm
        op: OPS.ADD,
        duration: 3,
      },
    ],
  },
};

export const PASSIVES_04 = {
  "04_oracle_insight": {
    id: "04_oracle_insight",
    name: "Thiên Cơ Hộ Thể",
    description:
      "Khiên trên người Nhà tiên tri có thể cộng dồn (tối đa 700% DEF). Đầu hiệp mới, cứ mỗi 200 điểm Khiên/HP Nhà tiên tri đã mất ở hiệp trước, toàn đội nhận 1 tầng Trí Sách Tồn trong 5 hiệp (+1% Crit DMG/tầng, tối đa 40 tầng độc lập).",
    effects: [
      {
        id: "oracle_shield_stack_cap",
        name: "Cộng Dồn Khiên",
        trigger: TRIGGERS.ALWAYS,
        type: EFFECT_TYPES.SHIELD,
        allowShieldStack: true,
        shieldCapDefMult: 7.0, // Giới hạn 700% DEF
      },
      {
        id: "oracle_wisdom_stack",
        name: "Trí Sách Tồn",
        trigger: TRIGGERS.TURN_START,
        type: EFFECT_TYPES.STAT_UP,
        target: "ALL_ALLIES",
        stat: STATS.CRIT_DMG,
        value: 1,
        op: OPS.ADD,
        duration: 5,
        maxStacks: 40,
        independentStacks: true,
        damageLostPerStack: 200, // Mỗi 200 Shield/HP mất = 1 stack
      },
    ],
  },
};

export const STIGMATA_04 = {
  "04_stigma1": {
    id: "04_stigma1",
    name: "Vết Thánh Tiên Tri",
    description:
      "Nhân vật hệ Siêu thực - Tri thức tăng 15% dmgDealt cho toàn đội. Khi bị tấn công, hồi 8% HP cho bản thân (1 lần/hiệp).",
    effects: [
      {
        name: "Tăng ST Toàn Đội",
        trigger: TRIGGERS.ALWAYS,
        target: "ALL_ALLIES",
        condition: {
          damageGroup: DAMAGE_GROUPS.REALITY,
          damageType: DAMAGE_TYPES.INTELLECT,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "stigma_hit_heal",
        name: "Hồi Phục Tiên Tri",
        trigger: TRIGGERS.ON_HIT,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.HP,
        value: 8,
        op: OPS.PERCENT,
        oncePerRound: true,
      },
    ],
  },
};

export const RELICS_04 = {
  "04_relic1": {
    id: "04_relic1",
    effects: [
      {
        name: "Nhánh 1",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DEF,
        value: 35,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 2",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DEF,
        value: 35,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 3",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DEF,
        value: 35,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 4",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HP,
        value: 300,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_REDUCTION,
        value: 8,
        op: OPS.ADD,
      },
    ], // Tổng: +105 DEF, +300 HP, +8% DMG Reduction
  },
};

export const ORBS_04 = {
  "04_orb1": {
    id: "04_orb1",
    name: "Tinh Cầu Tiên Tri",
    baseStats: {
      [STATS.HP]: 770,
      [STATS.ATK]: 50,
      [STATS.DEF]: 105,
    },
    bonusStat: {
      condition: { role: ROLES.SUPPORT },
      stat: STATS.SHIELD_BONUS,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Đầu mỗi hiệp hồi 1 Moxie. Khi dùng kỹ năng Defense, hồi máu bằng 6% HP của bản thân cho toàn đội (1 lần/hiệp).",
    effects: [
      {
        id: "orb04_turn_moxie",
        name: "Hồi Moxie Đầu Hiệp",
        trigger: TRIGGERS.TURN_START,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "orb04_def_team_heal",
        name: "Hồi Phục Hộ Mệnh",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Defense" },
        target: "ALL_ALLIES",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP,
        multiplier: 0.06,
        oncePerRound: true,
      },
    ],
  },
};
