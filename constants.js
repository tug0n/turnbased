export const STATS = {
  HP: "hp",
  ATK: "atk",
  DEF: "def",
  MAX_MOXIE: "maxMoxie",
  MOXIE: "moxie",
  AP: "ap",
  CRIT_RATE: "critRate",
  CRIT_DMG: "critDmg",
  DMG_DEALT: "dmgDealt",
  DMG_TAKEN: "dmgTaken",
  DMG_REDUCTION: "dmgReduction",
  DMG_RES: "res",
  ELEMENTAL_DMG: "elementalDmg",
  REALITY_DMG: "realityDmg",
  ICE_DMG: "iceDmg",
  FIRE_DMG: "fireDmg",
  LIGHTNING_DMG: "lightningDmg",
  PHYSICAL_DMG: "physicalDmg",
  INTELLECT_DMG: "intellectDmg",
  SPIRIT_DMG: "spiritDmg",
  DEF_PEN: "defPen",
  RES_PEN: "resPen",
  HEAL_BONUS: "healBonus",
  SHIELD_BONUS: "shieldBonus",
};

export const EFFECT_TYPES = {
  STAT_UP: "STAT_UP", // Buff chỉ số
  STAT_DOWN: "STAT_DOWN", // Debuff giảm chỉ số
  DOT: "DOT", // Sát thương theo lượt (Tê, Thiêu đốt...)
  HEAL: "HEAL", // Hồi máu
  SHIELD: "SHIELD", // Tạo khiên
  REGEN: "REGEN", // Hồi tài nguyên (Moxie, AP)
  BOUNCE_DAMAGE: "BOUNCE_DAMAGE", // Sát thương nảy ngẫu nhiên
  CONTROL: "CONTROL", // Khống chế (Choáng, Đóng băng...)
  CLEANSE: "CLEANSE", // Xóa debuff
};

export const TRIGGERS = {
  ALWAYS: "ALWAYS", // Luôn kích hoạt (chỉ số bị động)
  BATTLE_START: "BATTLE_START", // Đầu trận
  TURN_START: "TURN_START", // Đầu hiệp
  TURN_END: "TURN_END", // Cuối hiệp
  ON_ATTACK: "ON_ATTACK", // Khi ra đòn tấn công
  ON_ACTION: "ON_ACTION", // Khi thực hiện hành động
  ON_CALC_DAMAGE: "ON_CALC_DAMAGE", // Lúc đang tính sát thương
  ON_HIT: "ON_HIT", // Khi bị địch đánh trúng
  ON_APPLY_DEBUFF: "ON_APPLY_DEBUFF", // Khi gắn debuff thành công
  ON_ULTIMATE: "ON_ULTIMATE", // Khi tung Ultimate
  AFTER_ULTIMATE: "AFTER_ULTIMATE", // Ngay sau khi tung Ultimate
};

export const OPS = {
  ADD: "ADD", // Cộng thẳng (VD: critRate + 25, moxie + 1)
  PERCENT: "PERCENT", // Nhân phần trăm (VD: atk * (1 + 35/100))
};
