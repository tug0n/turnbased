import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_09 = {
  id: "char_09",
  name: "Phụ Hộ Giả",
  role: ROLES.SUPPORT,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.ICE,
  playstyle: PLAYSTYLES.SUPPORT,

  baseStats: {
    [STATS.HP]: 3140,
    [STATS.ATK]: 265,
    [STATS.DEF]: 370,
    [STATS.CRIT_RATE]: 20,
    [STATS.CRIT_DMG]: 130,
    [STATS.MAX_MOXIE]: 6,
  },

  cards: ["09_skill1", "09_skill2", "09_skill3"],
  ultimate: "09_ult",
  passive: "09_guardian_vow",
  stigmata: "09_stigma1",
  relics: "09_relic1",
  orb: "09_orb1",
};

export const CARDS_09 = {
  "09_skill1": {
    id: "09_skill1",
    name: "Hộ Mệnh Băng Tuyền",
    type: "Defense",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE", // Tự chọn đồng minh thấp máu nhất
    effects: [
      {
        id: "guardian_heal",
        name: "Hồi Phục",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP,
        multiplier: 0.12, // 12% Max HP của Phụ Hộ Giả
      },
      {
        id: "guardian_shield",
        name: "Khiên Hộ Mệnh",
        type: EFFECT_TYPES.SHIELD,
        scaleStat: STATS.DEF,
        multiplier: 1.5, // 150% DEF của Phụ Hộ Giả
        duration: 2,
      },
    ],
  },
  "09_skill2": {
    id: "09_skill2",
    name: "Khích Lệ Băng Giá",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "guardian_atk_up_15",
        name: "Tăng ATK",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.ATK,
        value: 15,
        op: OPS.PERCENT,
      },
    ],
  },
  "09_skill3": {
    id: "09_skill3",
    name: "Chuyên Tâm Phụ Hộ",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "guardian_self_sustain_up",
        name: "Tăng Trị Liệu & Khiên",
        type: EFFECT_TYPES.STAT_UP,
        multiStats: {
          [STATS.HEAL_BONUS]: 15,
          [STATS.SHIELD_BONUS]: 15,
        }, // Gộp chung 1 buff: +15% Heal Bonus & +15% Shield Bonus
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
  "09_ult": {
    id: "09_ult",
    name: "Hộ Mệnh Chỉ",
    type: "Buff",
    costType: STATS.MOXIE,
    cost: 6,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "guardian_dmg_up_20",
        name: "Tăng Sát Thương",
        type: EFFECT_TYPES.STAT_UP,
        duration: 3,
        stat: STATS.DMG_DEALT,
        value: 20,
        op: OPS.ADD,
      },
      {
        id: "guardian_seal",
        name: "Hộ Mệnh Chỉ",
        type: EFFECT_TYPES.STAT_UP,
        groupStatBonus: {
          [DAMAGE_GROUPS.ELEMENTAL]: {
            stat: STATS.DEF_PEN,
            value: 15,
            op: OPS.ADD,
          },
          [DAMAGE_GROUPS.REALITY]: {
            stat: STATS.RES_PEN,
            value: 12,
            op: OPS.ADD,
          },
        }, // Nguyên tố +15% DEF Pen | Siêu thực +12% RES Pen
        duration: 2,
      },
    ],
  },
};

export const PASSIVES_09 = {
  "09_guardian_vow": {
    id: "09_guardian_vow",
    name: "Lời Thề Phụ Hộ",
    description:
      "Khi đồng minh đang có Hộ Mệnh Chỉ sử dụng Ultimate, đồng minh đó tăng 10% DMG Reduction trong 2 hiệp; nếu đồng minh đó thuộc hệ Băng hoặc vai trò Đấu Sĩ thì tăng thêm 24% Crit DMG trong 2 hiệp (áp dụng trước khi Ultimate thi triển).",
    effects: [
      {
        id: "guardian_ult_dmg_red",
        name: "Hộ Mệnh Giảm ST",
        trigger: "ON_ANY_ALLY_ULT_BEFORE",
        condition: { casterHasBuff: "guardian_seal" },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_REDUCTION,
        value: 10,
        op: OPS.ADD,
        duration: 2,
      },
      {
        id: "guardian_ult_crit_dmg",
        name: "Hộ Mệnh Bạo Kích",
        trigger: "ON_ANY_ALLY_ULT_BEFORE",
        condition: {
          casterHasBuff: "guardian_seal",
          casterMatch: {
            damageTypes: [DAMAGE_TYPES.ICE],
            roles: [ROLES.FIGHTER],
          },
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 24,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
};

export const STIGMATA_09 = {
  "09_stigma1": {
    id: "09_stigma1",
    name: "Vết Thánh Phụ Hộ",
    description:
      "Nhân vật hệ Nguyên tố - Băng tăng 15% dmgDealt cho toàn đội. Khi bản thân sử dụng kỹ năng Buff, hồi phục cho đồng minh thấp máu nhất bằng 8% Max HP của Phụ Hộ Giả (1 lần/hiệp).",
    effects: [
      {
        name: "Tăng ST Toàn Đội",
        trigger: TRIGGERS.ALWAYS,
        target: "ALL_ALLIES",
        condition: {
          damageGroup: DAMAGE_GROUPS.ELEMENTAL,
          damageType: DAMAGE_TYPES.ICE,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "stigma09_buff_heal",
        name: "Phụ Hộ Hồi Phục",
        trigger: TRIGGERS.ON_ACTION,
        condition: { cardType: "Buff" },
        target: "LOWEST_HP_ALLY",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP,
        multiplier: 0.08,
        oncePerRound: true,
      },
    ],
  },
};

export const RELICS_09 = {
  "09_relic1": {
    id: "09_relic1",
    effects: [
      {
        name: "Nhánh 1",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HP,
        value: 300,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 2",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HP,
        value: 300,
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
        stat: STATS.DEF,
        value: 35,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HEAL_BONUS,
        value: 8,
        op: OPS.ADD,
      },
    ], // Tổng: +600 HP, +70 DEF, +8% Heal Bonus
  },
};

export const ORBS_09 = {
  "09_orb1": {
    id: "09_orb1",
    name: "Tinh Cầu Phụ Hộ",
    baseStats: {
      [STATS.HP]: 880,
      [STATS.ATK]: 60,
      [STATS.DEF]: 110,
    },
    bonusStat: {
      condition: { role: ROLES.SUPPORT },
      stat: STATS.SHIELD_BONUS,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Đầu trận và sau khi sử dụng Ultimate, hồi 1 Moxie cho bản thân. Khi đồng minh có từ 4 loại Buff trở lên, tăng 18% dmgDealt cho đồng minh đó trong 2 hiệp (tính độc lập từng người).",
    effects: [
      {
        id: "orb09_moxie_regen",
        name: "Hồi Moxie Phụ Hộ",
        trigger: [TRIGGERS.BATTLE_START, TRIGGERS.AFTER_ULTIMATE],
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "orb09_four_buff_dmg",
        name: "Cộng Hưởng Phụ Hộ",
        trigger: TRIGGERS.ON_ACTION,
        condition: { allyMinBuffs: 4 },
        target: "QUALIFIED_ALLIES",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 18,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
};
