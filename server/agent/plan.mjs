// 规划层（L3）：计划是可校验的数据，不是自然语言。
// 默认不规划；只有多问题/比较类请求才进入规划，计划必须通过校验才能执行。
import { AgentError } from './contracts.mjs';
import { TOOLS, toolCatalogue, validateToolArgs, executeTool } from './tools.mjs';

export const PLAN_LIMITS = {
  maxSteps: 3,
  maxToolCalls: 2
};

export function needsPlan(message) {
  const questions = (message.match(/[?？]/g) || []).length;
  if (questions >= 2) return true;
  if (/\b(compare|difference|versus|vs\.?)\b/i.test(message)) return true;
  return /(比较|区别|对比|然后|同时)/.test(message);
}

export function buildPlanPrompt({ message, evidenceIds, evidenceTitles }) {
  return [
    'You plan tool use for an exhibition guide agent. Tools are read-only.',
    'Available tools (JSON):',
    JSON.stringify(toolCatalogue()),
    '',
    'Return a single JSON object and nothing else:',
    '{"steps":[{"tool":"<name>","args":{...},"why":"<one sentence>","evidenceIds":["<id from the list below>"]}]}',
    '',
    `Rules: at most ${PLAN_LIMITS.maxSteps} steps; at most ${PLAN_LIMITS.maxToolCalls} non-navigate calls;`,
    'no duplicate steps; every evidenceIds entry must come from the list below;',
    'use "navigate" only when the visitor should be sent to a hall;',
    'prefer the fewest steps that answer the question.',
    '',
    'EVIDENCE IDS:',
    evidenceIds.map((id) => `${id} = ${evidenceTitles.get(id) || ''}`).join('\n'),
    '',
    `VISITOR QUESTION: ${message}`
  ].join('\n');
}

export function parsePlan(text, { evidenceIds }) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  let plan;
  try {
    plan = JSON.parse(cleaned);
  } catch {
    throw new AgentError('PLAN_INVALID', 'plan is not a single JSON object', 422);
  }
  if (!plan || typeof plan !== 'object' || !Array.isArray(plan.steps) || !plan.steps.length) {
    throw new AgentError('PLAN_INVALID', 'plan.steps must be a non-empty array', 422);
  }
  if (plan.steps.length > PLAN_LIMITS.maxSteps) {
    throw new AgentError('PLAN_INVALID', `plan exceeds ${PLAN_LIMITS.maxSteps} steps`, 422);
  }

  let toolCalls = 0;
  const seen = new Set();
  const steps = plan.steps.map((step) => {
    if (!step || typeof step !== 'object' || Array.isArray(step)) {
      throw new AgentError('PLAN_INVALID', 'step must be an object', 422);
    }
    const name = step.tool;
    if (typeof name !== 'string' || !TOOLS[name]) {
      throw new AgentError('PLAN_INVALID', `unknown tool: ${String(name)}`, 422);
    }
    if (name !== 'navigate') toolCalls += 1;
    validateToolArgs(name, step.args);
    const why = typeof step.why === 'string' ? step.why.trim() : '';
    if (!why || why.length > 200) {
      throw new AgentError('PLAN_INVALID', 'each step needs a short "why"', 422);
    }
    const ids = Array.isArray(step.evidenceIds) ? step.evidenceIds : [];
    const unknown = ids.filter((id) => !evidenceIds.includes(id));
    if (unknown.length) {
      throw new AgentError('PLAN_INVALID', `step cites ids outside retrieved evidence: ${unknown.join(',')}`, 422);
    }
    const signature = `${name}:${JSON.stringify(step.args)}`;
    if (seen.has(signature)) throw new AgentError('PLAN_INVALID', `duplicate step: ${signature}`, 422);
    seen.add(signature);
    return { tool: name, args: step.args, why, evidenceIds: ids };
  });

  if (toolCalls > PLAN_LIMITS.maxToolCalls) {
    throw new AgentError('PLAN_INVALID', `plan exceeds ${PLAN_LIMITS.maxToolCalls} tool calls`, 422);
  }
  return { steps };
}

export async function runPlan(index, plan, { evidenceIds }) {
  const seen = new Set(evidenceIds);
  const results = [];
  const newEvidence = [];
  let pendingAction = null;
  let stale = 0;
  let stopped = null;

  for (const step of plan.steps) {
    const result = await executeTool(index, step.tool, step.args);
    const fresh = result.evidenceIds.filter((id) => !seen.has(id));
    for (const id of result.evidenceIds) seen.add(id);

    if (step.tool !== 'navigate') {
      stale = fresh.length ? 0 : stale + 1;
      // 连续两步拿不到新证据 = 计划在原地打转：停止继续调用，用已有证据作答。
      if (stale >= 2) {
        stopped = 'no_progress';
        break;
      }
      newEvidence.push(...fresh);
    }
    if (step.tool === 'navigate') pendingAction = result.data.pending;

    results.push({ ...step, data: result.data, evidenceIds: result.evidenceIds });
  }

  return { results, newEvidence, pendingAction, stopped };
}
