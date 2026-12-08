import { render, renderLine, truncate } from './template.js';
import type { CanonicalEntity, Decision, FieldRule, FlowConfig } from './types.js';

class Hold extends Error {
  constructor(readonly reason: 'UNMAPPED_VALUE' | 'MAPPING_ERROR', message: string) {
    super(message);
  }
}

function translate(config: FlowConfig, mapName: string, value: string, what: string): string {
  const valueMap = config.valueMaps[mapName];
  if (!valueMap) throw new Hold('MAPPING_ERROR', `The settings name a matching table "${mapName}" that does not exist.`);
  const mapped = valueMap.map[value];
  if (mapped === undefined) {
    throw new Hold('UNMAPPED_VALUE', `${what} "${value}" is not in the matching table "${mapName}", so it was not guessed.`);
  }
  return mapped;
}

// A date-time carries its own offset; the calendar day is the one written in it, not the UTC day.
function calendarDate(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  if (!match?.[1]) throw new Hold('MAPPING_ERROR', `"${value}" is not a date the software can read.`);
  return match[1];
}

function applyRule(rule: FieldRule, entity: CanonicalEntity, config: FlowConfig): string | undefined {
  if (rule.const !== undefined) return rule.const;
  if (rule.template !== undefined) {
    const text = render(rule.template, entity);
    return rule.maxLength ? truncate(text, rule.maxLength) : text;
  }
  if (rule.from === undefined) throw new Hold('MAPPING_ERROR', `The rule for "${rule.target}" has no source.`);
  if (rule.from === 'externalId') return entity.externalId;
  if (rule.from === 'displayId') return entity.displayId;
  const field = entity.fields[rule.from];
  if (!field) return undefined;
  if (rule.valueMap) return translate(config, rule.valueMap, field.v, rule.from);
  if (rule.as === 'calendarDate') return calendarDate(field.v);
  if (rule.as === 'label' && field.t === 'enum') return field.label ?? field.v;
  return field.v;
}

export function decide(entity: CanonicalEntity, config: FlowConfig): Decision {
  if (entity.kind !== config.source.kind || !config.source.acceptTypes.includes(entity.nativeType)) {
    return {
      outcome: 'held',
      reason: 'TYPE_NOT_ACCEPTED',
      message: `Record ${entity.displayId} is of type "${entity.nativeType}", which this flow does not accept.`,
    };
  }
  try {
    const fields: Record<string, string> = {};
    for (const rule of config.fields) {
      const value = applyRule(rule, entity, config);
      if (value !== undefined && value !== '') fields[rule.target] = value;
    }
    if (config.managedBlock) {
      fields[config.managedBlock.target] = config.managedBlock.lines
        .map((line) => renderLine(line, entity))
        .filter((line): line is string => line !== undefined && line.trim() !== '')
        .join('\n');
    }
    let status: string | undefined;
    if (config.status) {
      if (!entity.state) throw new Hold('MAPPING_ERROR', `Record ${entity.displayId} has no state.`);
      status = translate(config, config.status.valueMap, entity.state.v, 'State');
    }
    return { outcome: 'create', target: { type: config.target.type, status, fields } };
  } catch (error) {
    if (error instanceof Hold) return { outcome: 'held', reason: error.reason, message: error.message };
    throw error;
  }
}
