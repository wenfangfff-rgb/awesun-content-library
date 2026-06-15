/**
 * 事实/卖点库（可维护）
 * - 这里的内容用于：
 *   1) 文案审校：识别“疑似产品事实但未在库内找到依据”的句子
 *   2) 内容生成：把库内事实拼进写作提示词，避免胡编
 *
 * 填写建议：
 * - 一条 fact 对应一个“可对外引用的事实/能力描述”
 * - evidenceUrl / evidenceTitle：尽量指向客服中心文章链接（或官方页面）
 * - keywords：写容易命中这条事实的中英文关键词（用于粗匹配）
 */
window.AWESUN_FACTS = [
  // 示例（请按真实材料替换/补充）
  // {
  //   id: "awesun-cross-platform",
  //   product: "向日葵",
  //   claimZh: "支持跨系统远程控制（例如 Windows/Mac 等）",
  //   claimEn: "Cross-platform remote access (e.g., Windows/macOS).",
  //   tags: ["Remote work", "IT support"],
  //   keywords: ["跨系统", "跨平台", "cross-platform", "Windows", "macOS"],
  //   evidenceTitle: "打破系统壁垒，跨系统掌控",
  //   evidenceUrl: "https://service.oray.com/question/48339.html",
  // },
];

