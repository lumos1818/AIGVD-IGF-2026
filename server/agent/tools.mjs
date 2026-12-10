// 工具层（L2）：只读、参数必须解析到真实实体、单次超时、返回体积上限。
// 任何参数不合法或执行失败都抛错中止，不做“猜一个”或“截断结果”的静默处理。
import { AgentError, DESTINATIONS } from './contracts.mjs';
import { search } from './retrieve.mjs';

const MAX_RESULT_CHARS = 4000;

export const TOOLS = {
  get_chunk: {
    description: 'Fetch one evidence block by its id (e.g. k-03).',
    readOnly: true,
    timeoutMs: 500,
    args: { id: { type: 'string', minLength: 3, maxLength: 16 } },
    required: ['id'],
    async run(index, args) {
      const chunk = index.byId.get(args.id);
      if (!chunk) throw new AgentError('TOOL_INVALID_ARGS', `unknown chunk id: ${args.id}`, 422);
      return {
        data: { id: chunk.id, title: chunk.title, dest: chunk.dest, text: chunk.text },
        evidenceIds: [chunk.id]
      };
    }
  },

  list_hall: {
    description: 'List the evidence blocks that belong to one hall.',
    readOnly: true,
    timeoutMs: 500,
    args: { hall: { type: 'string', enum: DESTINATIONS } },
    required: ['hall'],
    async run(index, args) {
      const chunks = index.chunks.filter((c) => c.dest === args.hall);
      return {
        data: { hall: args.hall, chunks: chunks.map((c) => ({ id: c.id, title: c.title })) },
        evidenceIds: chunks.map((c) => c.id)
      };
    }
  },

  search_exhibition: {
    description: 'Search the exhibition knowledge base and return matching evidence ids.',
    readOnly: true,
    timeoutMs: 2000,
    args: { query: { type: 'string', minLength: 2, maxLength: 300 } },
    required: ['query'],
    async run(index, args) {
      const { hits } = await search(index, args.query, { topK: 3, minSimilarity: 0 });
      return {
        data: { hits: hits.map((h) => ({ id: h.id, title: h.title, sim: Number(h.sim.toFixed(3)) })) },
        evidenceIds: hits.map((h) => h.id)
      };
    }
  },

  navigate: {
    description: 'Propose a navigation to a hall. Does not move the visitor by itself; the action is submitted after the answer is validated.',
    readOnly: true,
    timeoutMs: 200,
    args: { hall: { type: 'string', enum: DESTINATIONS } },
    required: ['hall'],
    async run(index, args) {
      return { data: { pending: { type: 'navigate', hall: args.hall } }, evidenceIds: [] };
    }
  }
};

export function toolCatalogue() {
  return Object.entries(TOOLS).map(([name, tool]) => ({
    name,
    description: tool.description,
    args: tool.args,
    required: tool.required
  }));
}

export function validateToolArgs(name, args) {
  const tool = TOOLS[name];
  if (!tool) throw new AgentError('PLAN_INVALID', `unknown tool: ${name}`, 422);
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new AgentError('PLAN_INVALID', `args of ${name} must be an object`, 422);
  }
  for (const key of Object.keys(args)) {
    if (!tool.args[key]) throw new AgentError('PLAN_INVALID', `${name} does not accept "${key}"`, 422);
  }
  for (const key of tool.required) {
    const value = args[key];
    const spec = tool.args[key];
    if (value === undefined || value === null || value === '') {
      throw new AgentError('PLAN_INVALID', `${name} is missing "${key}"`, 422);
    }
    if (spec.type === 'string' && typeof value !== 'string') {
      throw new AgentError('PLAN_INVALID', `${name}.${key} must be a string`, 422);
    }
    if (spec.enum && !spec.enum.includes(value)) {
      throw new AgentError('PLAN_INVALID', `${name}.${key} must be one of ${spec.enum.join('|')}`, 422);
    }
    if (spec.minLength && value.length < spec.minLength) {
      throw new AgentError('PLAN_INVALID', `${name}.${key} is too short`, 422);
    }
    if (spec.maxLength && value.length > spec.maxLength) {
      throw new AgentError('PLAN_INVALID', `${name}.${key} is too long`, 422);
    }
  }
}

export async function executeTool(index, name, args) {
  validateToolArgs(name, args);
  const tool = TOOLS[name];
  const result = await withTimeout(tool.run(index, args), tool.timeoutMs, name);
  if (JSON.stringify(result).length > MAX_RESULT_CHARS) {
    throw new AgentError('TOOL_RESULT_TOO_LARGE', `${name} returned more than ${MAX_RESULT_CHARS} chars`, 502);
  }
  return result;
}

function withTimeout(promise, ms, name) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new AgentError('TOOL_TIMEOUT', `${name} exceeded ${ms}ms`, 504)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
