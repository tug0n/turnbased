import { STATS } from "./constants.js";

// ==========================================
// 1. VAI TRÒ (ROLE)
// ==========================================
export const ROLES = {
  ASSASSIN: "Sát thủ",
  FIGHTER: "Đấu sĩ",
  MAGE: "Pháp sư",
  MARKSMAN: "Xạ thủ",
  SUPPORT: "Hỗ trợ",
};

export const ROLE_INFO = {
  [ROLES.ASSASSIN]: {
    name: "Sát thủ",
    description:
      "Chuyên dồn sát thương đơn mục tiêu, chỉ số bạo kích cao, máu thấp.",
  },
  [ROLES.FIGHTER]: {
    name: "Đấu sĩ",
    description: "Cân bằng giữa công và thủ, khả năng trụ giao tranh tốt.",
  },
  [ROLES.MAGE]: {
    name: "Pháp sư",
    description:
      "Gây sát thương diện rộng (MASS) hoặc khống chế, phụ thuộc vào kỹ năng.",
  },
  [ROLES.MARKSMAN]: {
    name: "Xạ thủ",
    description:
      "Gây sát thương duy trì ổn định qua từng hiệp, dễ tích lũy tài nguyên.",
  },
  [ROLES.SUPPORT]: {
    name: "Hỗ trợ",
    description:
      "Tăng sức mạnh cho đồng đội, hồi máu, tạo khiên hoặc gây debuff lên địch.",
  },
};

// ==========================================
// 2. NHÓM SÁT THƯƠNG (DAMAGE GROUP)
// ==========================================
export const DAMAGE_GROUPS = {
  REALITY: "Siêu thực",
  ELEMENTAL: "Nguyên tố",
};

export const DAMAGE_GROUP_INFO = {
  [DAMAGE_GROUPS.REALITY]: {
    name: "Siêu thực",
    statKey: STATS.REALITY_DMG, // Khớp với constants.js
    description:
      "Nhóm sát thương vật lý và tâm linh (Vật lý, Tri thức, Siêu linh).",
  },
  [DAMAGE_GROUPS.ELEMENTAL]: {
    name: "Nguyên tố",
    statKey: STATS.ELEMENTAL_DMG,
    description: "Nhóm sát thương tự nhiên (Băng, Hỏa, Lôi).",
  },
};

// ==========================================
// 3. HỆ SÁT THƯƠNG (DAMAGE TYPE)
// ==========================================
export const DAMAGE_TYPES = {
  // Nhóm Siêu thực
  PHYSICAL: "Vật lý",
  INTELLECT: "Tri thức",
  SPIRIT: "Siêu linh",
  // Nhóm Nguyên tố
  ICE: "Băng",
  FIRE: "Hỏa",
  LIGHTNING: "Lôi",
};

export const DAMAGE_TYPE_INFO = {
  [DAMAGE_TYPES.PHYSICAL]: {
    name: "Vật lý",
    group: DAMAGE_GROUPS.REALITY,
    statKey: STATS.PHYSICAL_DMG,
  },
  [DAMAGE_TYPES.INTELLECT]: {
    name: "Tri thức",
    group: DAMAGE_GROUPS.REALITY,
    statKey: STATS.INTELLECT_DMG,
  },
  [DAMAGE_TYPES.SPIRIT]: {
    name: "Siêu linh",
    group: DAMAGE_GROUPS.REALITY,
    statKey: STATS.SPIRIT_DMG,
  },
  [DAMAGE_TYPES.ICE]: {
    name: "Băng",
    group: DAMAGE_GROUPS.ELEMENTAL,
    statKey: STATS.ICE_DMG,
  },
  [DAMAGE_TYPES.FIRE]: {
    name: "Hỏa",
    group: DAMAGE_GROUPS.ELEMENTAL,
    statKey: STATS.FIRE_DMG,
  },
  [DAMAGE_TYPES.LIGHTNING]: {
    name: "Lôi",
    group: DAMAGE_GROUPS.ELEMENTAL,
    statKey: STATS.LIGHTNING_DMG,
  },
};

// ==========================================
// 4. LỐI CHƠI (PLAYSTYLE)
// ==========================================
export const PLAYSTYLES = {
  DPS: "DPS",
  SUB_DPS: "Sup-DPS",
  HYBRID: "Hybrid",
  SUPPORT: "Support",
  SUSTAIN: "Sustain",
};

export const PLAYSTYLE_INFO = {
  [PLAYSTYLES.DPS]: {
    name: "DPS",
    description: "Chủ lực gây sát thương chính của đội hình.",
  },
  [PLAYSTYLES.SUB_DPS]: {
    name: "Sup-DPS",
    description: "Vừa là chủ lực thứ 2 vừa có khả năng hỗ trợ team.",
  },
  [PLAYSTYLES.HYBRID]: {
    name: "Hybrid",
    description:
      "Lối chơi linh hoạt, có thể đảm nhận nhiều vai trò tùy tình huống.",
  },
  [PLAYSTYLES.SUPPORT]: {
    name: "Support",
    description:
      "Hỗ trợ cứng, chuyên buff/debuff vượt trội hơn Sup-DPS và Hybrid.",
  },
  [PLAYSTYLES.SUSTAIN]: {
    name: "Sustain",
    description: "Bảo kê, hồi máu hoặc tạo khiên để giữ cho toàn đội sống sót.",
  },
};
export const EFFECT_INFO = {
  freeze: {
    icon: "❄️",
    category: "Control",
    description: "Mất khả năng hành động trong thời gian hiệu lực.",
  },
  taunt: {
    icon: "🎯",
    category: "Taunt",
    description:
      "Thu hút toàn bộ đòn đánh của kẻ địch về phía bản thân và tăng 12% DMG Reduction. Chỉ 1 nhân vật có thể giữ hiệu ứng này cùng lúc.",
  },
  fire_fury: {
    icon: "🔥",
    category: "Tích tầng đặc biệt",
    description:
      "Mỗi tầng tăng thêm 50% ATK sát thương đơn mục tiêu khi thi triển Ultimate (tối đa 12 tầng, tồn tại đến khi dùng Ultimate; tối đa 600% ATK).",
  },
  "10_hac_an": {
    icon: "🗡️",
    category: "Đánh dấu (Debuff)",
    description:
      "Mục tiêu chịu thêm 15% sát thương. Debuff này được tính vào nội tại Đếm Án của Mật Ảnh.",
  },
  mock_battle: {
    icon: "🌪️",
    category: "Đánh dấu (Debuff)",
    description:
      "Khi Chiến binh Phong tấn công kẻ địch mang hiệu ứng này, tăng 30% DMG Dealt.",
  },
  paradox: {
    icon: "⚡",
    category: "Buff đặc biệt (Không hết hạn)",
    description:
      "Kháng 1 lần dính hiệu ứng Khống chế (Control), sau đó biến mất. Chỉ tồn tại tối đa 1 tầng và được tính là 1 loại Buff.",
  },
  stun: {
    icon: "💫",
    category: "Khống chế (Control)",
    description:
      "Bị Choáng, không thể hành động trong thời gian hiệu lực (vẫn nhận Moxie).",
  },
  petrify: {
    icon: "🗿",
    category: "Khống chế (Control)",
    description:
      "Bị Hóa Đá, không thể hành động trong thời gian hiệu lực (vẫn nhận Moxie).",
  },
  time_lock: {
    icon: "⏳",
    category: "Khống chế (Control)",
    description:
      "Bị Ngưng Đọng thời gian, không thể hành động trong thời gian hiệu lực (vẫn nhận Moxie).",
  },
  aim_mark: {
    icon: "🎯",
    category: "Đánh dấu (Debuff)",
    description:
      "Kẻ địch mang hiệu ứng này chịu thêm +20% DMG Dealt từ các đòn Bounce Attack.",
  },
  bullseyed: {
    icon: "🏹",
    category: "Tích tầng đặc biệt",
    description:
      "Cho phép Kỹ năng 3 của Xạ Công Thần không tiêu hao AP khi dùng nhưng vẫn hồi Moxie (tối đa 2 tầng, không hết hạn).",
  },
  guardian_seal: {
    icon: "⛅",
    category: "Buff đặc biệt",
    description:
      "Đồng minh hệ Nguyên tố tăng +15% DEF Pen; đồng minh hệ Siêu thực tăng +12% RES Pen. Khi dùng Ultimate sẽ kích hoạt Lời Thề Phụ Hộ.",
  },
  burn: {
    icon: "🔥",
    category: "DOT (Thiêu đốt)",
    description:
      "Gây sát thương theo lượt cuối hiệp (mặc định 25% ATK). Có thể xếp chồng độc lập tối đa 20 tầng trên mỗi mục tiêu.",
  },
};

// ==========================================
// 5. ICON LOẠI THẺ BÀI
// ==========================================
export const CARD_ICONS = {
  Attack: "⚔️",
  Debuff: "🌀",
  Buff: "✨",
  Defense: "🛡️",
  Ultimate: "🌩️",
};
