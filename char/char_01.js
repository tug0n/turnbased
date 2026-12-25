import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_01 = {
  id: "char_01",
  name: "Chiến binh Lôi",
  role: ROLES.ASSASSIN,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.LIGHTNING,
  playstyle: PLAYSTYLES.DPS,

  // Quy ước: critRate, critDmg lưu theo đơn vị % (25 = 25%)
  baseStats: {
    [STATS.HP]: 2200,
    [STATS.ATK]: 525,
    [STATS.DEF]: 200,
    [STATS.CRIT_RATE]: 25,
    [STATS.CRIT_DMG]: 150,
    [STATS.MAX_MOXIE]: 8,
  },

  cards: ["01_skill1", "01_skill2", "01_skill3"],
  ultimate: "01_ult",
  passive: "01_lightning_mark",
  stigmata: "01_stigma1",
  relics: "01_relic1",
  orb: "01_orb1",
};

export const CARDS_01 = {
  "01_skill1": {
    id: "01_skill1",
    name: "Lôi Trảm",
    type: "Attack", // Attack | Buff | Debuff | Defense
    costType: STATS.AP, // STATS.AP | STATS.MOXIE
    cost: 1,
    target: "SINGLE", // SINGLE | MASS | SELF
    multiplier: 200, // 200% ATK
    effects: [],
  },
  "01_skill2": {
    id: "01_skill2",
    name: "Lôi Xung",
    type: "Debuff",
    costType: STATS.AP,
    cost: 1,
    target: "MASS",
    targetCount: 3, // Số lượng kẻ địch bị ảnh hưởng
    multiplier: 50, // 50% ATK
    effects: [
      {
        id: "shock", // Thêm id để Passive/Condition dễ kiểm tra chính xác
        name: "Tê",
        type: EFFECT_TYPES.DOT,
        duration: 2,
        multiplier: 25, // Cuối hiệp gây 25% ATK
      },
    ],
  },
  "01_skill3": {
    id: "01_skill3",
    name: "Lôi Tấn",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "SELF",
    effects: [
      {
        id: "atk_up_35",
        name: "Tăng ATK",
        type: EFFECT_TYPES.STAT_UP,
        duration: 2,
        stat: STATS.ATK,
        value: 35,
        op: OPS.PERCENT, // Tăng 35% của chỉ số ATK hiện tại
      },
    ],
  },
  "01_ult": {
    id: "01_ult",
    name: "Thiên Lôi Giáng Thế",
    type: "Attack",
    costType: STATS.MOXIE,
    cost: 8,
    target: "SINGLE",
    multiplier: 550, // 550% ATK lên 1 mục tiêu
    effects: [
      {
        id: "thunder_bounce",
        name: "Thiên Lôi",
        type: EFFECT_TYPES.BOUNCE_DAMAGE,
        multiplier: 75, // 75% ATK mỗi hit
        count: 2, // 2 hit ngẫu nhiên
      },
    ],
  },
};

export const PASSIVES_01 = {
  "01_lightning_mark": {
    id: "01_lightning_mark",
    name: "Dấu Lôi Giáng",
    description:
      "Khi gắn Debuff Tê hoặc tấn công lên kẻ địch có debuff Tê, nhận 1 tầng Dấu Lôi trong 3 hiệp, tối đa 5 stacks (mỗi stack đếm lượt riêng).",
    effects: [
      {
        id: "lightning_mark_stack",
        name: "Dấu Lôi",
        trigger: [TRIGGERS.ON_APPLY_DEBUFF, TRIGGERS.ON_ATTACK], // Thời điểm kích hoạt
        condition: { debuffId: "shock" }, // Điều kiện: liên quan đến debuff "shock" (Tê)
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 6,
        op: OPS.ADD, // +6% dmgDealt mỗi tầng
        duration: 3,
        maxStacks: 5,
        independentStacks: true, // Cờ báo cho engine đếm lượt riêng từng stack
      },
    ],
  },
};

export const STIGMATA_01 = {
  "01_stigma1": {
    id: "01_stigma1",
    name: "Vết Thánh Lôi",
    description:
      "Nhân vật hệ Nguyên tố - Lôi tăng 20% elementalDmg. Khi dùng kỹ năng Attack, kỹ năng đó tăng 25% critRate.",
    effects: [
      {
        name: "Tăng sát thương hệ",
        trigger: TRIGGERS.ALWAYS, // Luôn có hiệu lực khi vào trận
        condition: {
          damageGroup: DAMAGE_GROUPS.ELEMENTAL,
          damageType: DAMAGE_TYPES.LIGHTNING,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.ELEMENTAL_DMG,
        value: 20,
        op: OPS.ADD,
      },
      {
        name: "Tăng crit rate",
        trigger: TRIGGERS.ON_CALC_DAMAGE, // Chỉ áp dụng khi đang tính sát thương kỹ năng
        condition: { cardType: "Attack" },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_RATE,
        value: 25,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_01 = {
  "01_relic1": {
    id: "01_relic1",
    // Các nhánh cộng chỉ số cố định trước khi vào trận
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
        stat: STATS.CRIT_RATE,
        value: 12,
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

export const ORBS_01 = {
  "01_orb1": {
    id: "01_orb1",
    name: "Tinh Cầu Lôi",
    baseStats: {
      [STATS.HP]: 535,
      [STATS.ATK]: 110,
      [STATS.DEF]: 50,
    }, // Cộng thẳng vào chỉ số gốc
    bonusStat: {
      condition: { role: ROLES.ASSASSIN },
      stat: STATS.CRIT_DMG,
      value: 24,
      op: OPS.ADD,
    },
    description:
      "Tấn công kẻ địch có ít nhất 1 debuff tăng 25% sát thương. Sau khi dùng Ultimate, hồi 1 Moxie.",
    effects: [
      {
        name: "Tăng sát thương",
        trigger: TRIGGERS.ON_CALC_DAMAGE,
        condition: { targetMinDebuffs: 1 },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_DEALT,
        value: 25,
        op: OPS.ADD,
      },
      {
        name: "Hồi Moxie",
        trigger: TRIGGERS.AFTER_ULTIMATE,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
    ],
  },
};
