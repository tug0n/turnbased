import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_07 = {
  id: "char_07",
  name: "Pháp Sư Lôi",
  role: ROLES.MAGE,
  damageGroup: DAMAGE_GROUPS.ELEMENTAL,
  damageType: DAMAGE_TYPES.LIGHTNING,
  playstyle: PLAYSTYLES.SUSTAIN,

  baseStats: {
    [STATS.HP]: 3140,
    [STATS.ATK]: 280,
    [STATS.DEF]: 420,
    [STATS.CRIT_RATE]: 15,
    [STATS.CRIT_DMG]: 130,
    [STATS.MAX_MOXIE]: 5,
  },

  cards: ["07_skill1", "07_skill2", "07_skill3"],
  ultimate: "07_ult",
  passive: "07_thunder_aegis",
  stigmata: "07_stigma1",
  relics: "07_relic1",
  orb: "07_orb1",
};

export const CARDS_07 = {
  "07_skill1": {
    id: "07_skill1",
    name: "Lôi Cầu",
    type: "Attack",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 150, // 150% ATK
    effects: [
      {
        id: "shock",
        name: "Tê",
        type: EFFECT_TYPES.DOT,
        duration: 2,
        multiplier: 25, // Cuối hiệp gây 25% ATK
      },
    ],
  },
  "07_skill2": {
    id: "07_skill2",
    name: "Kết Giới Sấm Sét",
    type: "Defense",
    costType: STATS.AP,
    cost: 2,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "thunder_mage_shield", // Dùng chung id với Ult để tự ghi đè nếu khiên mới lớn hơn (không cộng dồn, trừ Nhà tiên tri)
        name: "Khiên Lôi",
        type: EFFECT_TYPES.SHIELD,
        scaleStat: STATS.DEF,
        multiplier: 1.75, // 175% DEF
        duration: 2,
      },
    ],
  },
  "07_skill3": {
    id: "07_skill3",
    name: "Lôi Điện Khích Lệ",
    type: "Buff",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "thunder_inspire_dmg_20",
        name: "Lôi Điện Khích Lệ",
        type: EFFECT_TYPES.STAT_UP,
        targetCondition: {
          damageTypes: [DAMAGE_TYPES.LIGHTNING],
          roles: [ROLES.MAGE],
        }, // Chỉ áp dụng cho đồng minh hệ Lôi hoặc vai trò Pháp sư
        duration: 2,
        stat: STATS.DMG_DEALT,
        value: 20,
        op: OPS.ADD,
      },
    ],
  },
  "07_ult": {
    id: "07_ult",
    name: "Thiên Lôi Thanh Tẩy",
    type: "Defense",
    costType: STATS.MOXIE,
    cost: 5,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "thunder_cleanse_1",
        name: "Giải Khống",
        type: EFFECT_TYPES.CLEANSE,
        count: 1,
        prioritizeControl: true, // Ưu tiên xóa hiệu ứng Control trước
      },
      {
        id: "thunder_mage_shield", // Ghi đè Khiên Skill 2 vì 225% DEF > 175% DEF
        name: "Khiên Lôi",
        type: EFFECT_TYPES.SHIELD,
        scaleStat: STATS.DEF,
        multiplier: 2.25, // 225% DEF
        duration: 2,
      },
    ],
  },
};

export const PASSIVES_07 = {
  "07_thunder_aegis": {
    id: "07_thunder_aegis",
    name: "Hộ Thuẫn Sấm Sét",
    description:
      "Đồng minh đang có Khiên được tăng 12% DMG Reduction và 15% Crit DMG. Khi đồng minh bất kỳ (kể cả bản thân) bị dính hiệu ứng Khống chế, Pháp Sư Lôi lập tức hồi 1 Moxie (tối đa 1 lần/hiệp).",
    effects: [
      {
        id: "thunder_aegis_red",
        name: "Hộ Thuẫn Giảm ST",
        trigger: TRIGGERS.ALWAYS,
        condition: { allyHasShield: true },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.DMG_REDUCTION,
        value: 12,
        op: OPS.ADD,
      },
      {
        id: "thunder_aegis_crit_dmg",
        name: "Hộ Thuẫn Bạo Kích",
        trigger: TRIGGERS.ALWAYS,
        condition: { allyHasShield: true },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.CRIT_DMG,
        value: 15,
        op: OPS.ADD,
      },
      {
        id: "thunder_aegis_moxie",
        name: "Phản Ứng Lôi Điện",
        trigger: "ON_ALLY_CONTROLLED",
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
        oncePerRound: true,
      },
    ],
  },
};

export const STIGMATA_07 = {
  "07_stigma1": {
    id: "07_stigma1",
    name: "Vết Thánh Lôi Thuẫn",
    description:
      "Nhân vật hệ Nguyên tố - Lôi tăng 20% shieldBonus. Khi trên người bản thân hoặc đồng minh còn tồn tại Khiên, cuối hiệp hồi phục cho đồng minh thấp máu nhất bằng 10% Max HP của Pháp Sư Lôi.",
    effects: [
      {
        name: "Tăng độ dày khiên",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.ELEMENTAL,
          damageType: DAMAGE_TYPES.LIGHTNING,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.SHIELD_BONUS,
        value: 20,
        op: OPS.ADD,
      },
      {
        id: "stigma07_shield_heal",
        name: "Lôi Thuẫn Hồi Phục",
        trigger: TRIGGERS.TURN_END,
        condition: { teamHasShield: true },
        type: EFFECT_TYPES.HEAL,
        target: "LOWEST_HP_ALLY",
        scaleStat: STATS.HP,
        multiplier: 0.1,
      },
    ],
  },
};

export const RELICS_07 = {
  "07_relic1": {
    id: "07_relic1",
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
        stat: STATS.HP,
        value: 300,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 4",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.SHIELD_BONUS,
        value: 8,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.SHIELD_BONUS,
        value: 8,
        op: OPS.ADD,
      },
    ], // Tổng: +70 DEF, +300 HP, +16% Shield Bonus
  },
};

export const ORBS_07 = {
  "07_orb1": {
    id: "07_orb1",
    name: "Tinh Cầu Lôi Thuẫn",
    baseStats: {
      [STATS.HP]: 680,
      [STATS.ATK]: 55,
      [STATS.DEF]: 110,
    },
    bonusStat: {
      condition: { role: ROLES.MAGE },
      stat: STATS.SHIELD_BONUS,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Khi vào trận và sau khi dùng Ultimate, bản thân hồi 1 Moxie và nhận 1 tầng Nghịch Lý (tối đa 1 tầng, không hết hạn; kháng 1 lần dính hiệu ứng Khống chế rồi biến mất, được tính là 1 loại Buff).",
    effects: [
      {
        id: "orb07_moxie_regen",
        name: "Hồi Moxie Lôi Thuẫn",
        trigger: [TRIGGERS.BATTLE_START, TRIGGERS.AFTER_ULTIMATE],
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        id: "paradox",
        name: "Nghịch Lý",
        trigger: [TRIGGERS.BATTLE_START, TRIGGERS.AFTER_ULTIMATE],
        type: EFFECT_TYPES.STAT_UP,
        blocksControl: true, // Kháng 1 lần dính Control rồi tự xóa
        noExpiry: true, // Không hết hạn theo hiệp, tính là 1 loại Buff
        maxStacks: 1,
      },
    ],
  },
};
