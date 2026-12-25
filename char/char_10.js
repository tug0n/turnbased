import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_10 = {
  id: "char_10",
  name: "Mật Ảnh",
  role: ROLES.ASSASSIN,
  damageGroup: DAMAGE_GROUPS.REALITY,
  damageType: DAMAGE_TYPES.INTELLECT,
  playstyle: PLAYSTYLES.DPS,

  baseStats: {
    [STATS.HP]: 2250,
    [STATS.ATK]: 520,
    [STATS.DEF]: 205,
    [STATS.CRIT_RATE]: 30,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 7,
  },

  cards: ["10_skill1", "10_skill2", "10_skill3"],
  ultimate: "10_ult",
  passive: "10_debuff_hunt",
  stigmata: "10_stigma1",
  relics: "10_relic1",
  orb: "10_orb1",
};

export const CARDS_10 = {
  "10_skill1": {
    id: "10_skill1",
    name: "Hắc Ấn",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 125,
    effects: [
      {
        id: "10_hac_an",
        name: "Hắc Ấn",
        type: EFFECT_TYPES.STAT_DOWN,
        stat: STATS.DMG_TAKEN,
        value: 15,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
  "10_skill2": {
    id: "10_skill2",
    name: "Ảnh Bộ",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "10_shadowstep_crit",
        name: "Ảnh Bộ — Chính Xác",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 25,
        op: OPS.ADD,
        duration: 2,
      },
      {
        id: "10_shadowstep_pen",
        name: "Ảnh Bộ — Xuyên Giáp",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DEF_PEN,
        value: 20,
        op: OPS.ADD,
        duration: 2,
      },
    ],
  },
  "10_skill3": {
    id: "10_skill3",
    name: "Đoạt Mệnh",
    type: "Attack",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 200,
    effects: [],
  },
  "10_ult": {
    id: "10_ult",
    name: "Tuyệt Ảnh",
    type: "Attack",
    costType: STATS.MOXIE,
    cost: 7,
    target: "SINGLE",
    multiplier: 500,
    effects: [],
  },
};

export const PASSIVES_10 = {
  "10_debuff_hunt": {
    id: "10_debuff_hunt",
    name: "Đếm Án",
    description:
      "Khi gây sát thương lên kẻ địch, nhận thêm DMG Dealt theo số debuff đang có trên mục tiêu: +15% với 1 debuff, thêm +15% từ 2 debuff và thêm +15% từ 3 debuff trở lên (tối đa +45%). Khi tấn công mục tiêu đang mang Hắc Ấn, hồi 1 Moxie (tối đa 1 lần mỗi hiệp).",
    effects: [
      {
        id: "10_case_damage_1",
        name: "Kẽ Hở Thứ Nhất",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 1 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "10_case_damage_2",
        name: "Kẽ Hở Thứ Hai",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 2 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "10_case_damage_3",
        name: "Kẽ Hở Thứ Ba",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 3 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "10_case_moxie",
        name: "Truy Đuổi",
        trigger: TRIGGERS.ON_ATTACK,
        condition: { debuffId: "10_hac_an" },
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
        oncePerRound: true,
      },
    ],
  },
};

export const STIGMATA_10 = {
  "10_stigma1": {
    id: "10_stigma1",
    name: "Vết Thánh Mật Ảnh",
    description:
      "Nhân vật hệ Siêu thực - Tri thức tăng 20% realityDmg. Khi tấn công kẻ địch có ít nhất 2 debuff, đòn đánh tăng 25% Crit DMG.",
    effects: [
      {
        name: "Tăng sát thương hệ",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.REALITY,
          damageType: DAMAGE_TYPES.INTELLECT,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.REALITY_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        id: "10_stigma_opening",
        name: "Tử Huyệt",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 2 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 25,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_10 = {
  "10_relic1": {
    id: "10_relic1",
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
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
    ],
  },
};

export const ORBS_10 = {
  "10_orb1": {
    id: "10_orb1",
    name: "Tinh Cầu Mật Ảnh",
    baseStats: {
      [STATS.HP]: 500,
      [STATS.ATK]: 110,
      [STATS.DEF]: 45,
    },
    bonusStat: {
      condition: { role: ROLES.ASSASSIN },
      stat: STATS.CRIT_RATE,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Khi vào trận hồi 1 Moxie cho bản thân. Khi bản thân tấn công kẻ địch có 1/2/3 debuffs trên người, tăng 10/20/30% Crit dmg cho đòn đánh đó.",
    effects: [
      {
        id: "10_orb_start_moxie",
        name: "Mật Ảnh Khai Trận",
        trigger: TRIGGERS.BATTLE_START,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "10_orb_debuff_crit_dmg",
        name: "Mật Ảnh Debuff",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 1 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 10,
        op: OPS.ADD,
      },
      {
        id: "10_orb_debuff_crit_dmg_2",
        name: "Mật Ảnh Debuff",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 2 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        id: "10_orb_debuff_crit_dmg_3",
        name: "Mật Ảnh Debuff",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 3 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 30,
        op: OPS.ADD,
      },
    ],
  },
};
