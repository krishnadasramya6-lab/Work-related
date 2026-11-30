import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { FlowConfig } from '../core/types.js';

export function parseFlowConfig(text: string): FlowConfig {
  const config = parse(text) as FlowConfig;
  if (config?.schemaVersion !== 1) throw new Error('Settings file: schemaVersion must be 1.');
  if (!config.source?.kind || !Array.isArray(config.source.acceptTypes)) throw new Error('Settings file: source is incomplete.');
  if (!config.target?.type) throw new Error('Settings file: target type is missing.');
  if (!Array.isArray(config.fields)) throw new Error('Settings file: fields must be a list.');
  for (const [name, valueMap] of Object.entries(config.valueMaps ?? {})) {
    if (valueMap.onUnmapped !== 'hold') throw new Error(`Settings file: matching table "${name}" must hold unknown values.`);
  }
  for (const rule of config.fields) {
    if (rule.valueMap && !config.valueMaps?.[rule.valueMap]) throw new Error(`Settings file: matching table "${rule.valueMap}" is not defined.`);
  }
  return config;
}

export function loadFlowConfig(path: string): FlowConfig {
  return parseFlowConfig(readFileSync(path, 'utf8'));
}
