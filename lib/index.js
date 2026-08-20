import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "A/B测试样本量";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "ab_sample",
    description: "A/B测试样本量：按参数精确计算，返回详细结果。",
    parameters: {"base_pct":{"type":"number","required":true,"description":"当前转化率（%）"},"lift_pct":{"type":"number","description":"期望提升幅度（%），默认10"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const baseCtr = Number(a.base_pct) / 100, lift = Number(a.lift_pct || 10) / 100;
  const targetCtr = baseCtr * (1 + lift);
  const z = 1.96, p = (baseCtr + targetCtr) / 2;
  const n = 2 * p * (1 - p) * Math.pow(z, 2) / Math.pow(baseCtr - targetCtr, 2);
  return { output: { base_pct: baseCtr * 100, target_pct: r2(targetCtr * 100), sample_per_group: Math.ceil(n), total: Math.ceil(n * 2), note: "A/B测试样本量（α=0.05, 90%检验力）：n=2×p(1-p)×z²/差²。转化率5%想测出10%提升，每组约需2.6万访客。" } };
})(args),
  }));
}

export { apply, inject, name };
