export interface RulePreset {
    rule: string;
    name: string;
    default?: boolean;
    recommendedPresets: {
        random: number
    }
}