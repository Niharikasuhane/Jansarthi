import { STATES_AND_UTS } from '../data/schemesData';

export const ALL_INDIA_TOKEN = 'all';

const stripKey = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[\s\-_.,/'":;|]+/g, '');

// Build canonical lookup map from STATES_AND_UTS (slugs, codes, English & Hindi names, condensed keys)
const STATE_ALIAS_MAP = new Map([
  ['all', ALL_INDIA_TOKEN],
  ['allindia', ALL_INDIA_TOKEN],
  ['panindia', ALL_INDIA_TOKEN],
  ['india', ALL_INDIA_TOKEN],
  ['central', ALL_INDIA_TOKEN],
  ['nctofdelhi', 'delhi'],
  ['newdelhi', 'delhi'],
  ['orissa', 'odisha'],
  ['pondicherry', 'puducherry'],
  ['jandk', 'jammu-kashmir'],
  ['jammukashmir', 'jammu-kashmir'],
  ['andamannicobar', 'andaman-nicobar'],
  ['andamanandnicobar', 'andaman-nicobar'],
  ['andamannicobarislands', 'andaman-nicobar'],
  ['dnhdd', 'dadra-nagar-haveli-daman-diu'],
  ['dadranagarhaveli', 'dadra-nagar-haveli-daman-diu'],
  ['damananddiu', 'dadra-nagar-haveli-daman-diu'],
]);

for (const region of STATES_AND_UTS) {
  STATE_ALIAS_MAP.set(region.slug, region.slug);
  STATE_ALIAS_MAP.set(stripKey(region.slug), region.slug);
  STATE_ALIAS_MAP.set(stripKey(region.code), region.slug);
  STATE_ALIAS_MAP.set(stripKey(region.en), region.slug);
  STATE_ALIAS_MAP.set(stripKey(region.hi), region.slug);
}

/**
 * Normalizes any state identifier ("Madhya Pradesh", "MadhyaPradesh", "MP", "madhya-pradesh")
 * to its canonical state slug (e.g. "madhya-pradesh") or "all".
 * Returns null when input is empty or unrecognized.
 */
export function normalizeStateId(input) {
  if (!input) return null;
  const cleaned = stripKey(input);
  if (!cleaned) return null;
  return STATE_ALIAS_MAP.get(cleaned) || null;
}

/**
 * Returns the canonical region object from STATES_AND_UTS for any valid state string, or null.
 */
export function getStateInfo(input) {
  const canonical = normalizeStateId(input);
  if (!canonical || canonical === ALL_INDIA_TOKEN) return null;
  return STATES_AND_UTS.find((r) => r.slug === canonical) || null;
}

/**
 * Extracts normalized applicable state IDs from a scheme/scholarship record.
 * Excludes empty or invalid state arrays safely.
 */
export function getNormalizedApplicableStates(item) {
  if (!item || typeof item !== 'object') return [];
  const raw = Array.isArray(item.applicable_states)
    ? item.applicable_states
    : Array.isArray(item.states)
      ? item.states
      : [];
  const normalized = [];
  for (const s of raw) {
    const id = normalizeStateId(s);
    if (id && !normalized.includes(id)) normalized.push(id);
  }
  return normalized;
}

/**
 * Returns normalized government type ('central' | 'state').
 */
export function getGovernmentType(item) {
  const raw = String(item?.government_type || item?.level || '').toLowerCase();
  if (raw === 'central' || raw === 'central_govt') return 'central';
  return 'state';
}

/**
 * Determines whether a scheme or scholarship applies to a selected state.
 * - Selected 'all' (or omitted): keeps all verified records that declare valid applicability.
 * - Selected specific state (e.g. 'MP' / 'Madhya Pradesh' / 'madhya-pradesh'):
 *   - Central scheme: applicable if not in excluded_states AND (applicable_states has 'all' OR selected state).
 *   - State scheme: applicable ONLY if applicable_states explicitly includes selected state.
 *   - Records with missing/invalid applicability are strictly excluded.
 */
export function isSchemeApplicableToState(item, selectedStateInput) {
  const applicable = getNormalizedApplicableStates(item);
  if (applicable.length === 0) return false;

  if (!selectedStateInput || String(selectedStateInput).trim() === '') {
    return true;
  }

  const target = normalizeStateId(selectedStateInput);
  if (!target) return false;
  if (target === ALL_INDIA_TOKEN) return true;

  const excluded = Array.isArray(item?.excluded_states)
    ? item.excluded_states.map(normalizeStateId).filter(Boolean)
    : [];
  if (excluded.includes(target)) return false;

  const govType = getGovernmentType(item);
  if (govType === 'central') {
    return applicable.includes(ALL_INDIA_TOKEN) || applicable.includes(target);
  }

  return applicable.includes(target);
}

/**
 * Orders results cleanly when a specific state is active:
 * State-specific schemes first, then verified Central schemes available in that state.
 */
export function sortSchemesForState(items, selectedStateInput) {
  const target = normalizeStateId(selectedStateInput);
  if (!target || target === ALL_INDIA_TOKEN) return items;

  return [...items].sort((a, b) => {
    const aType = getGovernmentType(a) === 'state' ? 0 : 1;
    const bType = getGovernmentType(b) === 'state' ? 0 : 1;
    return aType - bType;
  });
}
