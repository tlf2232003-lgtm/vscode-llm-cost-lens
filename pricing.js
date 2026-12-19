const MODELS = [
  { id: "gpt-4o", name: "GPT-4o", inPer1M: 2.50, outPer1M: 10.00 },
  { id: "gpt-4o-mini", name: "GPT-4o mini", inPer1M: 0.15, outPer1M: 0.60 },
  { id: "claude-3.7-sonnet", name: "Claude 3.7 Sonnet", inPer1M: 3.00, outPer1M: 15.00 },
  { id: "deepseek-v3", name: "DeepSeek V3", inPer1M: 0.27, outPer1M: 1.10 },
  { id: "deepseek-r1", name: "DeepSeek R1", inPer1M: 0.55, outPer1M: 2.19 },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", inPer1M: 0.15, outPer1M: 0.60 }
];

function estimateTokens(text) {
  if (!text) return 0;
  // Fast heuristic: ~3.8 chars per token for mixed English/code, ~1.5 chars for CJK
  let cjk = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x4E00 && code <= 0x9FFF) cjk++;
  }
  const nonCjk = text.length - cjk;
  return Math.max(1, Math.round(nonCjk / 3.8 + cjk / 1.5));
}

function estimateCosts(tokens, outRatio = 0.25) {
  const outTokens = Math.round(tokens * outRatio);
  return MODELS.map((m) => {
    const inputCost = (tokens / 1e6) * m.inPer1M;
    const outputCost = (outTokens / 1e6) * m.outPer1M;
    return {
      ...m,
      tokens,
      outTokens,
      inputCost,
      totalCost: inputCost + outputCost
    };
  });
}

module.exports = { MODELS, estimateTokens, estimateCosts };
