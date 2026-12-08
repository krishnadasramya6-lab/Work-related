import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { PlanningSettings } from '../core/planning.js';
import type { RoutingSettings, WalkSettings } from '../core/routing.js';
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

export type RoutingConfig = RoutingSettings & {
  schemaVersion: number;
  flow: string;
  source: { markerAttribute: string; walkPrefixes: string[] };
};

export function parseRoutingConfig(text: string): RoutingConfig {
  const config = parse(text) as RoutingConfig;
  if (config?.schemaVersion !== 1) throw new Error('Settings file: schemaVersion must be 1.');
  if (config.mode !== 'nearest' && config.mode !== 'all') throw new Error('Settings file: mode must be "nearest" or "all".');
  if (!Number.isInteger(config.maxLevels) || config.maxLevels < 1) throw new Error('Settings file: maxLevels must be a whole number of 1 or more.');
  if (!config.source?.markerAttribute || !Array.isArray(config.source.walkPrefixes)) throw new Error('Settings file: source is incomplete.');
  if (!config.target?.type) throw new Error('Settings file: target type is missing.');
  if (!Array.isArray(config.fields) || !Array.isArray(config.routes)) throw new Error('Settings file: fields and routes must be lists.');
  return config;
}

export function loadRoutingConfig(path: string): RoutingConfig {
  return parseRoutingConfig(readFileSync(path, 'utf8'));
}

export type PlanningConfig = PlanningSettings & {
  schemaVersion: number;
  flow: string;
  source: { attributes: { subject: string; answers: Record<string, string> }; markerAttribute: string; walkPrefixes: string[] };
  walk: WalkSettings;
};

export function parsePlanningConfig(text: string): PlanningConfig {
  const config = parse(text) as PlanningConfig;
  if (config?.schemaVersion !== 1) throw new Error('Settings file: schemaVersion must be 1.');
  if (!config.taskType || !config.value) throw new Error('Settings file: taskType and value are needed.');
  if (!Array.isArray(config.drivers) || !Array.isArray(config.matches)) throw new Error('Settings file: drivers and matches must be lists.');
  if (!config.source?.attributes?.subject || !config.source.attributes.answers) throw new Error('Settings file: source attributes are incomplete.');
  for (const driver of config.drivers) {
    if (!(driver.answer in config.source.attributes.answers)) throw new Error(`Settings file: driver "${driver.answer}" has no attribute.`);
  }
  return config;
}

export function loadPlanningConfig(path: string): PlanningConfig {
  return parsePlanningConfig(readFileSync(path, 'utf8'));
}
