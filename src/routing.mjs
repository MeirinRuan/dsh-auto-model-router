const continuation = /^(?:继续|接着|好的|好|再试一次|再试试|重试|按这个继续|同上)[，,。！!\s]*$/;
const textOf = message => message.content.filter(part => part.type === 'text').map(part => part.text).join('\n');
export const modelKey = model => JSON.stringify([model.provider, model.model]);
const profiles = {
  light: ['light', 'low'], visualSimple: ['vision', 'low'], visual: ['vision', 'medium'],
  small: ['general', 'low'], balanced: ['general', 'medium'], deep: ['general', 'high'], review: ['general', 'xhigh'],
  expert: ['expert', 'high'], expertReview: ['expert', 'xhigh'],
};

export function isHumanInput(message) {
  return message.source?.kind === 'user' && !/^(?:<system-reminder>|<goal_round>|<goal_blocked>|MNEMON RUNTIME|\[MNEMON\]|Time sampled|Current runtime context|The working directory changed|background job |Team message from |Agent .+ sent a message:)/.test(textOf(message).trim());
}

export function modelPurpose(model) {
  if (model.purpose && model.purpose !== 'auto') return model.purpose;
  const label = model.model+' '+model.name;
  if (/\bluna\b/i.test(label)) return 'light';
  if (/\bterra\b/i.test(label)) return 'vision';
  if (/\bastra\b/i.test(label)) return 'expert';
  return 'general';
}

export function classifyTask(text, context, image) {
  const expert = /多轮.*(?:仍|无法)|反复.*无法定位|疑难根因|多系统|跨系统|升级模型|换更强.*模型|旗舰模型/.test(context);
  const review = /深度(?:审查|研究|调查|审计)|安全审计|长(?:调用)?链.*(?:调查|归因)|xhigh|超高强度/i.test(context);
  const visual = image || /截图|图中|技术图纸|视觉|识别.*图片|图片.*(?:识别|理解|核对)|界面.*(?:定位|对比)|UI.*(?:对比|布局)/i.test(text);
  const implementation = /编写|修复|修改|实现|重构|开发|代码|脚本/.test(text);
  if ((expert || /极难|最困难/.test(context)) && review) return ['expertReview', '高难度深度调查或审查'];
  if (expert) return ['expert', '疑难根因或多系统判断'];
  if (review) return ['review', '深度审查或长链路调查'];
  if (visual && !implementation) return [/只(?:识别|找出|列出)|简单.*(?:截图|图片)|图片.*分类/.test(text) ? 'visualSimple' : 'visual', '视觉识别或界面核对'];
  if (/跨(?:文件|模块|端|服)|迁移|重构|状态机|并发|兼容|加解密|解密|审批.*下载|源码.*(?:链路|调用|修复)|多个.*规则|各自.*策略|已有.*配置/.test(context)) return ['deep', '复杂调试或兼容改动'];
  if (/批量.*(?:分类|提取|摘要|转换|初筛)|(?:分类|提取|摘要|格式转换).*(?:批量|大量)|提取.*(?:ID|编号|字段)|短摘要|机械.*(?:替换|转换)/i.test(text) && !implementation) return ['light', '范围明确的提取或批处理'];
  if (/按(?:照)?(?:历史|模板|既定方案)|只改|仅改|已定位|方案已确定|改(?:一下)?(?:时间|日期|字段)|是什么|什么意思|区别|解释|中转站|apikey|看不到|拿得到|怎么理解/i.test(text)) return ['small', '明确的小改动或简短解释'];
  return ['balanced', '常规工程任务'];
}

export function selectionFor(model, effort) {
  const available = model.reasoning?.efforts.map(item => item.id).filter(id => id !== 'max');
  if (available && !available.length) return null;
  let chosen;
  if (available?.length) {
    const levels = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh'];
    const index = levels.indexOf(effort);
    chosen = available.includes(effort) ? effort : levels.slice(index).find(id => available.includes(id))
      || levels.slice(0, index).reverse().find(id => available.includes(id))
      || (available.includes(model.reasoning.defaultEffort) ? model.reasoning.defaultEffort : available[0]);
  }
  return {provider: model.provider, model: model.model, ...(chosen ? {reasoningEffort: chosen} : {})};
}

export function decideRoute({message, history, current, models, pressureTokens = 0}) {
  const text = textOf(message).trim();
  const currentImage = message.content.some(part => part.type === 'image');
  if (!text && !currentImage && !message.content.some(part => part.type === 'file')) return null;
  if (!models.length) throw new Error('请先在插件设置中勾选参与自动切换的模型。');
  const needsImage = [message, ...history].some(item => item.content.some(part => part.type === 'image'));
  const supports = model => (!needsImage || model.modalities.includes('image')) && (!model.contextWindow || model.contextWindow >= pressureTokens);
  const retained = current && models.find(model => modelKey(model) === modelKey(current) && supports(model));
  if (continuation.test(text) && retained && (current.reasoningEffort || retained.reasoning?.defaultEffort) !== 'max' && (!current.reasoningEffort || retained.reasoning?.efforts.some(item => item.id === current.reasoningEffort))) {
    return {selection: current, role: 'continue', reason: '继续当前任务，沿用已勾选的当前模型和强度。'};
  }
  const previous = history.filter(item => item.role === 'user' && isHumanInput(item)).slice(-2).map(textOf).join('\n');
  const context = /这个|这两个|刚才|之前|原来|已有|还有|再|一下/.test(text) && text.length < 120 ? previous+'\n'+text : text;
  const [role, reason] = classifyTask(text, context, currentImage);
  const [purpose, effort] = profiles[role];
  const eligible = models.filter(supports).map(model => ({model, selection: selectionFor(model, effort)})).filter(item => item.selection);
  if (!eligible.length) throw new Error('勾选的模型无法接收当前上下文，或只支持手动max档位。');
  const picked = eligible.find(item => modelPurpose(item.model) === purpose)
    || eligible.find(item => modelPurpose(item.model) === 'general') || eligible[0];
  const actual = picked.selection.reasoningEffort || '通道默认';
  return {selection: picked.selection, role, reason: `${reason}；在已勾选模型中选择${picked.model.name || picked.model.model}，强度${actual}。`};
}
