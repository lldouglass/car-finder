import { RELIABILITY_DATA, type VehicleReliability } from './reliability-data';
import { VEHICLE_CONSTANTS } from './constants';

/**
 * One public reliability page per make/model in RELIABILITY_DATA.
 * URL: /reliability/{make-slug}/{model-slug}
 */

export function toSlug(text: string): string {
    return text
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function modelPagePath(make: string, model: string): string {
    return `/reliability/${toSlug(make)}/${toSlug(model)}`;
}

/**
 * Only pages with model-specific facts (years to avoid or known issues) are
 * worth indexing. The rest stay reachable for readers but carry noindex so
 * near-empty pages don't drag down the site's quality in search.
 */
export function isIndexableModel(v: VehicleReliability): boolean {
    return v.yearsToAvoid.length > 0 || (v.knownIssues?.length ?? 0) > 0;
}

export function getAllModelEntries(): VehicleReliability[] {
    return RELIABILITY_DATA;
}

export function getModelEntry(makeSlug: string, modelSlug: string): VehicleReliability | null {
    return (
        RELIABILITY_DATA.find((v) => toSlug(v.make) === makeSlug && toSlug(v.model) === modelSlug) ?? null
    );
}

export function getMakeEntries(make: string): VehicleReliability[] {
    return RELIABILITY_DATA.filter((v) => v.make === make);
}

export function getAllMakes(): string[] {
    return [...new Set(RELIABILITY_DATA.map((v) => v.make))].sort((a, b) => a.localeCompare(b));
}

const AVG_MILES_PER_YEAR = VEHICLE_CONSTANTS.avgMilesPerYear;

export function lifespanYears(miles: number): number {
    return Math.round(miles / AVG_MILES_PER_YEAR);
}

export function averageOf(entries: VehicleReliability[], pick: (v: VehicleReliability) => number): number {
    if (entries.length === 0) return 0;
    return entries.reduce((sum, v) => sum + pick(v), 0) / entries.length;
}

export function scoreLabel(score: number): string {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Average';
    if (score >= 2) return 'Below average';
    return 'Poor';
}

/** "a Honda" / "an Acura" */
export function withArticle(name: string): string {
    return /^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`;
}

export { AVG_MILES_PER_YEAR };
