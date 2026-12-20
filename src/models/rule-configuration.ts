export interface RuleConfiguration {
    name: string;
    rule: string;
    default?: boolean;
    recommendedPresets: {
        random: number
    }
}