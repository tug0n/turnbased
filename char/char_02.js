import { STATS, EFFECT_TYPES, TRIGGERS, OPS } from "../constants.js";
import { ROLES, DAMAGE_GROUPS, DAMAGE_TYPES, PLAYSTYLES } from "../info.js";

export const CHAR_02 = {
  id: "char_02",
  name: "Chiến binh Lá",
  role: ROLES.MAGE,
  damageGroup: DAMAGE_GROUPS.REALITY,
  damageType: DAMAGE_TYPES.SPIRIT,
  playstyle: PLAYSTYLES.SUSTAIN,

  baseStats: {
    [STATS.HP]: 3200, // Máu cao để tối ưu lượng hồi máu & trụ giao tranh
    [STATS.ATK]: 320,
    [STATS.DEF]: 300,
    [STATS.CRIT_RATE]: 20,
    [STATS.CRIT_DMG]: 130,
    [STATS.MAX_MOXIE]: 6, // Mốc Moxie thấp (6) để quay Ultimate bảo kê nhanh
  },

  cards: ["02_skill1", "02_skill2", "02_skill3"],
  ultimate: "02_ult",
  passive: "02_leaf_blessing",
  stigmata: "02_stigma1",
  relics: "02_relic1",
  orb: "02_orb1",
};

export const CARDS_02 = {
  "02_skill1": {
    id: "02_skill1",
    name: "Phi Diệp",
    type: "Attack",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE",
    multiplier: 200, // 200% ATK (dùng để tích Moxie khi đội hình đang đầy máu)
    effects: [],
  },
  "02_skill2": {
    id: "02_skill2",
    name: "Hồi Xuân Thảo",
    type: "Defense",
    costType: STATS.AP,
    cost: 1,
    target: "SINGLE", // Hồi máu toàn đội
    effects: [
      {
        id: "leaf_heal",
        name: "Hồi Phục",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP, // Hồi máu dựa theo Max HP của Chiến binh Lá
        multiplier: 0.25, // Hồi 25% Max HP cho 1 đồng minh thấp máu nhất
      },
    ],
  },
  "02_skill3": {
    id: "02_skill3",
    name: "Màn Chắn Diệp Lục",
    type: "Defense",
    costType: STATS.AP,
    cost: 1,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "leaf_shield",
        name: "Khiên Lá",
        type: EFFECT_TYPES.SHIELD,
        scaleStat: STATS.DEF,
        multiplier: 1.25, // Tạo khiên bằng 125% Max Def cho toàn đội
        duration: 1,
      },
    ],
  },
  "02_ult": {
    id: "02_ult",
    name: "Thánh Rừng Tái Sinh",
    type: "Defense",
    costType: STATS.MOXIE,
    cost: 6,
    target: "ALL_ALLIES",
    effects: [
      {
        id: "forest_rebirth_heal",
        name: "Đại Hồi Phục",
        type: EFFECT_TYPES.HEAL,
        scaleStat: STATS.HP,
        multiplier: 0.12, // Hồi mạnh 12% Max HP cho toàn đội
      },
      {
        id: "forest_blessing",
        name: "Chúc Phúc Rừng Già",
        type: EFFECT_TYPES.HEAL,
        trigger: TRIGGERS.TURN_END,
        scaleStat: STATS.HP,
        multiplier: 0.08, //Hồi 8% Max HP vào cuối hiệp, kéo dài 2 hiệp
        duration: 2,
      },
    ],
  },
};

export const PASSIVES_02 = {
  "02_leaf_blessing": {
    id: "02_leaf_blessing",
    name: "Phúc Lành Cổ Thụ",
    description:
      "Khi đồng minh có hiệu ứng Chúc Phúc Rừng Già, tăng 30% Crit Damage khi tấn công, đồng thời khi Chiến binh Lá sử dụng kỹ năng bất kỳ sẽ hồi 10% HP cho bản thân, kích hoạt 1 lần mỗi hiệp.",
    effects: [
      {
        id: "passive_regen_hp",
        name: "Hồi Phục Cổ Thụ",
        trigger: TRIGGERS.ON_ACTION,
        condition: { selfHasBuff: "forest_blessing" },
        type: EFFECT_TYPES.HEAL,
        target: "SELF",
        scaleStat: STATS.HP,
        multiplier: 0.1,
      },
      {
        id: "passive_crit_dmg_up",
        name: "Tăng Crit DMG",
        trigger: TRIGGERS.ON_ACTION,
        condition: { allyHasBuff: "forest_blessing" },
        type: EFFECT_TYPES.STAT_UP,
        target: "ALL_ALLIES",
        stat: STATS.CRIT_DMG,
        value: 30,
        op: OPS.ADD,
      },
    ],
  },
};

export const STIGMATA_02 = {
  "02_stigma1": {
    id: "02_stigma1",
    name: "Vết Thánh Sinh Mệnh",
    description:
      "Nhân vật hệ Siêu thực - Siêu linh tăng 15% healBonus và 15% shieldBonus.",
    effects: [
      {
        name: "Tăng hồi phục",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.REALITY,
          damageType: DAMAGE_TYPES.SPIRIT,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HEAL_BONUS,
        value: 15,
        op: OPS.ADD,
      },
      {
        name: "Tăng độ dày khiên",
        trigger: TRIGGERS.ALWAYS,
        condition: {
          damageGroup: DAMAGE_GROUPS.REALITY,
          damageType: DAMAGE_TYPES.SPIRIT,
        },
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.SHIELD_BONUS,
        value: 15,
        op: OPS.ADD,
      },
    ],
  },
};

export const RELICS_02 = {
  "02_relic1": {
    id: "02_relic1",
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
        stat: STATS.HP,
        value: 300,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 4",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HEAL_BONUS,
        value: 8,
        op: OPS.ADD,
      },
      {
        name: "Nhánh 5",
        type: EFFECT_TYPES.STAT_UP,
        stat: STATS.HEAL_BONUS,
        value: 8,
        op: OPS.ADD,
      },
    ], // Tổng 5 nhánh: +900 HP và +16% Heal Bonus
  },
};

export const ORBS_02 = {
  "02_orb1": {
    id: "02_orb1",
    name: "Tinh Cầu Sinh Mệnh",
    baseStats: {
      [STATS.HP]: 750,
      [STATS.ATK]: 60,
      [STATS.DEF]: 80,
    },
    bonusStat: {
      condition: { role: ROLES.MAGE },
      stat: STATS.HEAL_BONUS,
      value: 15,
      op: OPS.ADD,
    },
    description:
      "Khi vào trận hồi 1 điểm Moxie, sau khi sử dụng Ultimate, hồi 1 điểm Moxie. Khi người trang bị bị tấn công, hồi 8% HP.",
    effects: [
      {
        name: "Hồi Moxie",
        trigger: TRIGGERS.BATTLE_START,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.MOXIE,
        value: 1,
        op: OPS.ADD,
      },
      {
        name: "Hồi HP",
        trigger: TRIGGERS.ON_HIT,
        type: EFFECT_TYPES.REGEN,
        stat: STATS.HP,
        value: 8,
        op: OPS.PERCENT,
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
