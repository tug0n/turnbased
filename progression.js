import { CHARACTERS } from "./char/char.js";
import { ENEMIES } from "./enemy.js";

// ==========================================
// 1. HẰNG SỐ TIẾN TRÌNH & KHỞI TẠO MẶC ĐỊNH
// ==========================================
export const PROGRESS_STORAGE_KEY = "tung_turnbased_progression_v1";

export const STARTER_CHARS = ["char_01", "char_02", "char_03", "char_04"];
export const STORY_TEAM_IDS = [...STARTER_CHARS];

export const ADVENTURE_BRANCHES = {
  CONTINUE: {
    id: "CONTINUE",
    name: "Đánh tiếp",
    description: "Tiến thẳng vào chặng kế tiếp với điều kiện tiêu chuẩn.",
    enemyHpMult: 1.0,
    enemyAtkMult: 1.0,
    healTeamRatio: 0,
    tokenMultiplier: 1.0,
  },
  REST: {
    id: "REST",
    name: "Hồi phục",
    description: "Nghỉ chân hồi 35% Max HP cho toàn đội trước trận kế (thưởng Token 0.85x).",
    enemyHpMult: 1.0,
    enemyAtkMult: 1.0,
    healTeamRatio: 0.35,
    tokenMultiplier: 0.85,
  },
  HIGH_RISK: {
    id: "HIGH_RISK",
    name: "Rủi ro cao",
    description: "Địch tăng +20% HP và +10% ATK, đổi lại thưởng Token 1.5x.",
    enemyHpMult: 1.2,
    enemyAtkMult: 1.1,
    healTeamRatio: 0,
    tokenMultiplier: 1.5,
  },
};

export const TOKEN_CONFIG = {
  STORY_STAGE_REWARDS: {
    1: 30,
    2: 40,
    3: 60,
    4: 90, // Gói Token khởi đầu
    5: 120, // Đủ mua 1 char bậc thấp (giá 150-200) khi cộng dồn màn 4-5
  },
  STORY_DEFEAT_TOKEN_RATIO: 0,
  ADVENTURE_WIN_BASE: 45,
  ADVENTURE_LOSS_RATIO: 0.25,
  ADVENTURE_RUN_CLEAR_BONUS: 120,
  DAMAGE_DIVISOR: 12000, // Mỗi 12.000 ST gây ra -> +1 Token
  HEAL_SHIELD_DIVISOR: 2500, // Mỗi 2.500 Heal/Shield -> +1 Token
  FAST_CLEAR_ROUND_TARGET: 8,
  FAST_CLEAR_BONUS_PER_ROUND: 4,
};

export const SHOP_CATALOG = [
  { charId: "char_05", price: 180, tier: "Cơ bản" },
  { charId: "char_06", price: 220, tier: "Cơ bản" },
  { charId: "char_07", price: 200, tier: "Cơ bản" },
  { charId: "char_08", price: 240, tier: "Nâng cao" },
  { charId: "char_09", price: 240, tier: "Nâng cao" },
  { charId: "char_10", price: 280, tier: "Hiếm" },
  { charId: "char_11", price: 300, tier: "Hiếm" },
];

// ==========================================
// 2. CẤU HÌNH STORY MODE (5 MÀN KHỞI ĐẦU)
// ==========================================
export const STORY_STAGES = [
  {
    stage: 1,
    title: "Nhịp AP, Khắc Hệ & Debuff Mở Đường",
    subtitle: "3 Quái thường • Tập trung đánh điểm yếu & khuếch đại sát thương",
    teamIds: [...STORY_TEAM_IDS],
    enemyIds: ["enemy_02", "enemy_06", "enemy_01"],
    enemyHpScale: 0.25,
    enemyAtkScale: 0.75,
    enemyStartMoxie: {},
    tokenReward: TOKEN_CONFIG.STORY_STAGE_REWARDS[1],
    unlocks: ["weakness_badge", "dmg_taken_breakdown"],
    tutorialTips: [
      "Mỗi hiệp đội hình có 10 teamAP để chia sẻ giữa các đồng minh.",
      "Đánh trúng điểm yếu hệ (LIGHTNING lên Cung Thủ Hỏa Ngục, INTELLECT lên Oan Hồn Cổ Mộ) nhận 1.2x sát thương cuối.",
      "Hãy dùng [04_skill3] (Ấn Ký Sụp Đổ: +24% DMG Taken) trước khi dồn [01_skill1] hoặc [03_skill1].",
    ],
  },
  {
    stage: 2,
    title: "Tầng Khiên, Taunt & Thanh Lọc",
    subtitle: "2 Quái debuff/DOT + 1 Quái đánh đơn mạnh",
    teamIds: [...STORY_TEAM_IDS],
    enemyIds: ["enemy_03", "enemy_04", "enemy_09"],
    enemyHpScale: 0.35,
    enemyAtkScale: 0.85,
    enemyStartMoxie: {},
    tokenReward: TOKEN_CONFIG.STORY_STAGE_REWARDS[2],
    unlocks: ["special_stack_ui"],
    tutorialTips: [
      "Khiên thường ([02_skill3]) ghi đè khiên cùng loại, còn khiên của Nhà tiên tri ([04_skill2]) được cộng dồn tối đa 700% DEF.",
      "Dùng [03_skill2] (Thanh Tẩy Băng Giá) để xóa debuff/DOT khó chịu.",
      "Kích hoạt [04_ult] (Taunt) để hút đòn đánh đơn và tích tầng [Trí Sách Tồn] (+1% Crit DMG toàn đội mỗi 200 Khiên/HP mất).",
    ],
  },
  {
    stage: 3,
    title: "DOT & Cộng Hưởng Buff Đội Hình",
    subtitle: "1 Elite + 2 Quái thường",
    teamIds: [...STORY_TEAM_IDS],
    enemyIds: ["enemy_elite_01", "enemy_05", "enemy_02"],
    enemyHpScale: 0.45,
    enemyAtkScale: 0.9,
    enemyStartMoxie: {},
    tokenReward: TOKEN_CONFIG.STORY_STAGE_REWARDS[3],
    unlocks: ["buff_debuff_tab"],
    tutorialTips: [
      "Dùng [01_skill2] (Lôi Xung) gắn [Tê] để kích hoạt nội tại Dấu Lôi Giáng (+6% DMG Dealt/tầng, tối đa 5).",
      "Kết hợp [04_skill1] và [03_skill3] để đồng minh đạt >= 2 loại buff, kích hoạt Cộng Hưởng Băng (+20% DMG Dealt).",
    ],
  },
  {
    stage: 4,
    title: "Xoay Tua Moxie & Khống Chế Đóng Băng",
    subtitle: "2 Elite gần đầy Moxie",
    teamIds: [...STORY_TEAM_IDS],
    enemyIds: ["enemy_elite_02", "enemy_elite_03"],
    enemyHpScale: 0.55,
    enemyAtkScale: 0.95,
    enemyStartMoxie: {
      enemy_0: 2,
      enemy_1: 3,
    },
    tokenReward: TOKEN_CONFIG.STORY_STAGE_REWARDS[4],
    unlocks: ["side_quests"],
    sideQuests: [
      { id: "sq_win_under_8", label: "Hoàn thành trong <= 8 hiệp", bonusTokens: 20 },
      { id: "sq_no_ally_down", label: "Không có đồng minh bị hạ gục", bonusTokens: 25 },
    ],
    tutorialTips: [
      "Tận dụng MAX_MOXIE thấp (6) của Chiến binh Lá và Chiến binh Băng để xoay Ultimate nhanh.",
      "Canh [03_ult] (Đóng Băng) ngắt lượt Elite gần đầy Moxie trước khi xả [01_ult] dồn sát thương.",
    ],
  },
  {
    stage: 5,
    title: "Cao Trào Biên Giới",
    subtitle: "1 Boss + 1 Elite + 1 Quái thường",
    teamIds: [...STORY_TEAM_IDS],
    enemyIds: ["enemy_boss_01", "enemy_elite_03", "enemy_01"],
    enemyHpScale: 0.65,
    enemyAtkScale: 1.0,
    enemyStartMoxie: {
      enemy_0: 1,
    },
    tokenReward: TOKEN_CONFIG.STORY_STAGE_REWARDS[5],
    unlocks: ["adventure_mode", "token_shop"],
    tutorialTips: [
      "Lượt kẻ địch luôn chạy theo thứ tự: BOSS → ELITE → NORMAL.",
      "Giữ nhịp hồi máu của Chiến binh Lá, dọn quái phụ trước khi Boss xả Ultimate và quản lý Taunt + Đóng Băng hợp lý.",
    ],
  },
];

// ==========================================
// 3. SAVE / LOAD HELPER (localStorage + fallback)
// ==========================================
let memoryStorage = null;

function createDefaultProgress() {
  return {
    storyCleared: [],
    adventureUnlocked: false,
    tokens: 0,
    unlockedChars: [...STARTER_CHARS],
    runsCompleted: 0,
    unlockedFeatures: [],
    activeAdventureRun: null,
  };
}

function normalizeProgress(raw) {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== "object") return base;

  const storyCleared = Array.isArray(raw.storyCleared)
    ? [...new Set(raw.storyCleared.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))].sort((a, b) => a - b)
    : [];

  const unlockedChars = Array.isArray(raw.unlockedChars)
    ? [...new Set([...STARTER_CHARS, ...raw.unlockedChars.filter((id) => CHARACTERS[id])])]
    : [...STARTER_CHARS];

  const unlockedFeatures = Array.isArray(raw.unlockedFeatures)
    ? [...new Set(raw.unlockedFeatures.filter((f) => typeof f === "string"))]
    : [];

  const adventureUnlocked = Boolean(raw.adventureUnlocked || storyCleared.includes(5));

  return {
    storyCleared,
    adventureUnlocked,
    tokens: Math.max(0, Math.floor(Number(raw.tokens) || 0)),
    unlockedChars,
    runsCompleted: Math.max(0, Math.floor(Number(raw.runsCompleted) || 0)),
    unlockedFeatures,
    activeAdventureRun:
      raw.activeAdventureRun && typeof raw.activeAdventureRun === "object"
        ? raw.activeAdventureRun
        : null,
  };
}

function getStorage() {
  try {
    if (typeof globalThis !== "undefined" && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Bỏ qua nếu môi trường chặn localStorage
  }
  return null;
}

export function loadProgress() {
  const storage = getStorage();
  try {
    if (storage) {
      const saved = storage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        const parsed = normalizeProgress(JSON.parse(saved));
        memoryStorage = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback sang bộ nhớ tạm nếu JSON hỏng
  }
  if (!memoryStorage) memoryStorage = createDefaultProgress();
  return memoryStorage;
}

export function saveProgress(nextProgress) {
  const normalized = normalizeProgress(nextProgress);
  memoryStorage = normalized;
  const storage = getStorage();
  try {
    if (storage) {
      storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // Bỏ qua lỗi quota
  }
  return normalized;
}

export function getProgress() {
  return loadProgress();
}

export function resetProgress() {
  return saveProgress(createDefaultProgress());
}

// ==========================================
// 4. HELPER STORY MODE
// ==========================================
export function getStoryStage(stageNumber) {
  return STORY_STAGES.find((s) => s.stage === Number(stageNumber)) || null;
}

export function isStoryStageUnlocked(stageNumber, progress = loadProgress()) {
  const n = Number(stageNumber);
  if (n === 1) return true;
  if (n < 1 || n > STORY_STAGES.length) return false;
  return progress.storyCleared.includes(n - 1);
}

export function getStoryBattleConfig(stageNumber) {
  const stage = getStoryStage(stageNumber);
  if (!stage) return null;
  return {
    mode: "STORY",
    stage: stage.stage,
    allyIds: [...stage.teamIds],
    enemyIds: [...stage.enemyIds],
    enemyHpScale: stage.enemyHpScale,
    enemyAtkScale: stage.enemyAtkScale,
    enemyStartMoxie: { ...stage.enemyStartMoxie },
    branchId: "CONTINUE",
  };
}

// ==========================================
// 5. CHẾ ĐỘ PHIÊU LƯU NGẪU NHIÊN (ADVENTURE RUN)
// ==========================================
function generateDefaultBossWave() {
  const bosses = Object.values(ENEMIES)
    .filter((e) => e.tier === "BOSS")
    .map((e) => e.id);
  const elites = Object.values(ENEMIES)
    .filter((e) => e.tier === "ELITE")
    .map((e) => e.id);
  const normals = Object.values(ENEMIES)
    .filter((e) => e.tier === "NORMAL" || e.tier === "BASIC")
    .map((e) => e.id);

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return [pick(bosses), pick(elites), pick(normals)].filter(Boolean);
}

export function startAdventureRun({
  totalStages = null,
  allyIds = null,
  waveGenerator = null,
} = {}) {
  const progress = loadProgress();
  if (!progress.adventureUnlocked) {
    return { ok: false, reason: "Chế độ Phiêu lưu chưa mở khóa (cần thắng Story Màn 5)." };
  }

  const stageCount =
    Number.isInteger(totalStages) && totalStages >= 3 && totalStages <= 5
      ? totalStages
      : 3 + Math.floor(Math.random() * 3); // Ngẫu nhiên 3–5 chặng

  const team = Array.isArray(allyIds) && allyIds.length > 0
    ? allyIds.filter((id) => progress.unlockedChars.includes(id)).slice(0, 4)
    : progress.unlockedChars.slice(0, 4);

  const stages = [];
  for (let i = 1; i <= stageCount; i++) {
    const isBossStage = i === stageCount;
    const enemies = isBossStage
      ? generateDefaultBossWave()
      : typeof waveGenerator === "function"
        ? waveGenerator()
        : generateDefaultBossWave().slice(1);
    stages.push({
      stage: i,
      isBossStage,
      enemyIds: enemies,
      cleared: false,
      branchId: "CONTINUE",
    });
  }

  const run = {
    startedAt: Date.now(),
    totalStages: stageCount,
    currentStage: 1,
    teamIds: team,
    stages,
    pendingBranchChoice: false,
    healNextBattleRatio: 0,
    totalTokensEarned: 0,
  };

  progress.activeAdventureRun = run;
  saveProgress(progress);
  return { ok: true, run };
}

export function chooseAdventureBranch(branchId) {
  const branch = ADVENTURE_BRANCHES[branchId];
  if (!branch) {
    return { ok: false, reason: `Nhánh không hợp lệ: ${branchId}` };
  }

  const progress = loadProgress();
  const run = progress.activeAdventureRun;
  if (!run) {
    return { ok: false, reason: "Không có chuyến Phiêu lưu nào đang diễn ra." };
  }

  const stageObj = run.stages.find((s) => s.stage === run.currentStage);
  if (stageObj) {
    stageObj.branchId = branch.id;
  }
  run.pendingBranchChoice = false;
  run.healNextBattleRatio = branch.healTeamRatio || 0;
  saveProgress(progress);
  return { ok: true, branch, run };
}

export function getAdventureBattleConfig() {
  const progress = loadProgress();
  const run = progress.activeAdventureRun;
  if (!run) return null;

  const stageObj = run.stages.find((s) => s.stage === run.currentStage);
  if (!stageObj) return null;

  const branch = ADVENTURE_BRANCHES[stageObj.branchId] || ADVENTURE_BRANCHES.CONTINUE;
  return {
    mode: "ADVENTURE",
    stage: stageObj.stage,
    allyIds: [...run.teamIds],
    enemyIds: [...stageObj.enemyIds],
    branchId: branch.id,
    enemyHpScale: branch.enemyHpMult,
    enemyAtkScale: branch.enemyAtkMult,
    healAlliesRatio: run.healNextBattleRatio || 0,
  };
}

// ==========================================
// 6. TÍNH THƯỞNG TOKEN & LƯU KẾT QUẢ TRẬN ĐẤU
// ==========================================
function summarizeMatchStats(matchStats = null) {
  if (!matchStats) return { damageDealt: 0, healShield: 0 };
  if (Array.isArray(matchStats)) {
    return matchStats.reduce(
      (acc, m) => ({
        damageDealt: acc.damageDealt + (m?.damageDealt || 0),
        healShield: acc.healShield + (m?.healShield || 0),
      }),
      { damageDealt: 0, healShield: 0 },
    );
  }
  return {
    damageDealt: Number(matchStats.damageDealt) || 0,
    healShield: Number(matchStats.healShield) || 0,
  };
}

export function calculateBattleTokenReward({
  mode = "FREE",
  stage = 1,
  isVictory = false,
  round = 1,
  matchStats = null,
  branchId = "CONTINUE",
  runCompleted = false,
} = {}) {
  const totals = summarizeMatchStats(matchStats);
  const perfBonus =
    Math.floor(totals.damageDealt / TOKEN_CONFIG.DAMAGE_DIVISOR) +
    Math.floor(totals.healShield / TOKEN_CONFIG.HEAL_SHIELD_DIVISOR);
  const fastBonus =
    isVictory && round <= TOKEN_CONFIG.FAST_CLEAR_ROUND_TARGET
      ? (TOKEN_CONFIG.FAST_CLEAR_ROUND_TARGET - round + 1) *
        TOKEN_CONFIG.FAST_CLEAR_BONUS_PER_ROUND
      : 0;

  if (mode === "STORY") {
    if (!isVictory) return 0;
    const base = TOKEN_CONFIG.STORY_STAGE_REWARDS[stage] || 30;
    return base + fastBonus;
  }

  if (mode === "ADVENTURE") {
    const branch = ADVENTURE_BRANCHES[branchId] || ADVENTURE_BRANCHES.CONTINUE;
    const rawWin = TOKEN_CONFIG.ADVENTURE_WIN_BASE + perfBonus + fastBonus;
    if (isVictory) {
      const stageTokens = Math.round(rawWin * branch.tokenMultiplier);
      return stageTokens + (runCompleted ? TOKEN_CONFIG.ADVENTURE_RUN_CLEAR_BONUS : 0);
    }
    return Math.max(
      5,
      Math.round(rawWin * TOKEN_CONFIG.ADVENTURE_LOSS_RATIO),
    );
  }

  return 0;
}

export function recordBattleResult({
  mode = "FREE",
  stage = 1,
  isVictory = false,
  round = 1,
  matchStats = null,
  branchId = "CONTINUE",
  alliesAlive = null,
} = {}) {
  const progress = loadProgress();
  const newlyUnlockedFeatures = [];
  let runCompleted = false;
  let firstTimeClear = false;
  let sideQuestBonus = 0;

  if (mode === "STORY" && isVictory) {
    const stageDef = getStoryStage(stage);
    if (!progress.storyCleared.includes(stage)) {
      progress.storyCleared.push(stage);
      progress.storyCleared.sort((a, b) => a - b);
      firstTimeClear = true;
    }

    if (stageDef?.unlocks) {
      for (const f of stageDef.unlocks) {
        if (!progress.unlockedFeatures.includes(f)) {
          progress.unlockedFeatures.push(f);
          newlyUnlockedFeatures.push(f);
        }
      }
    }

    if (stage === 5 && !progress.adventureUnlocked) {
      progress.adventureUnlocked = true;
    }

    if (firstTimeClear && stageDef?.sideQuests) {
      for (const q of stageDef.sideQuests) {
        if (q.id === "sq_win_under_8" && round <= 8) sideQuestBonus += q.bonusTokens;
        if (q.id === "sq_no_ally_down" && alliesAlive === STORY_TEAM_IDS.length) {
          sideQuestBonus += q.bonusTokens;
        }
      }
    }
  }

  if (mode === "ADVENTURE" && progress.activeAdventureRun) {
    const run = progress.activeAdventureRun;
    if (isVictory) {
      const st = run.stages.find((s) => s.stage === stage);
      if (st) st.cleared = true;
      run.healNextBattleRatio = 0;

      if (stage >= run.totalStages) {
        runCompleted = true;
        progress.runsCompleted += 1;
        progress.activeAdventureRun = null;
      } else {
        run.currentStage = stage + 1;
        run.pendingBranchChoice = true;
      }
    } else {
      progress.activeAdventureRun = null;
    }
  }

  const baseTokenEarned = calculateBattleTokenReward({
    mode,
    stage,
    isVictory,
    round,
    matchStats,
    branchId,
    runCompleted,
  });

  // Lần đầu qua Story nhận đủ thưởng; đánh lại Story nhận 40% thưởng cơ bản
  const storyAdjusted =
    mode === "STORY" && !firstTimeClear && isVictory
      ? Math.round(baseTokenEarned * 0.4)
      : baseTokenEarned;

  const tokensEarned = storyAdjusted + sideQuestBonus;
  progress.tokens += tokensEarned;
  saveProgress(progress);

  return {
    mode,
    stage,
    isVictory,
    firstTimeClear,
    runCompleted,
    tokensEarned,
    sideQuestBonus,
    totalTokens: progress.tokens,
    adventureUnlocked: progress.adventureUnlocked,
    newlyUnlockedFeatures,
    progress,
  };
}

// ==========================================
// 7. TOKEN SHOP
// ==========================================
export function getShopCatalog(progress = loadProgress()) {
  return SHOP_CATALOG.map((item) => {
    const tpl = CHARACTERS[item.charId];
    return {
      ...item,
      name: tpl?.name || item.charId,
      role: tpl?.role || "",
      damageType: tpl?.damageType || "",
      owned: progress.unlockedChars.includes(item.charId),
      canAfford: progress.tokens >= item.price,
    };
  });
}

export function buyCharacterInShop(charId) {
  const progress = loadProgress();
  const entry = SHOP_CATALOG.find((item) => item.charId === charId);
  if (!entry || !CHARACTERS[charId]) {
    return { ok: false, reason: "Nhân vật không có trong Token Shop." };
  }
  if (!progress.adventureUnlocked && !progress.unlockedFeatures.includes("token_shop")) {
    return { ok: false, reason: "Token Shop chưa mở khóa (cần thắng Story Màn 5)." };
  }
  if (progress.unlockedChars.includes(charId)) {
    return { ok: false, reason: "Bạn đã sở hữu nhân vật này rồi." };
  }
  if (progress.tokens < entry.price) {
    return {
      ok: false,
      reason: `Không đủ Token (cần ${entry.price}, hiện có ${progress.tokens}).`,
    };
  }

  progress.tokens -= entry.price;
  progress.unlockedChars.push(charId);
  saveProgress(progress);

  return {
    ok: true,
    charId,
    name: CHARACTERS[charId].name,
    pricePaid: entry.price,
    remainingTokens: progress.tokens,
    unlockedChars: [...progress.unlockedChars],
  };
}
