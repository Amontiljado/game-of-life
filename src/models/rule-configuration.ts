export interface RuleConfiguration {
    rule: string;
    name: string;
    default?: boolean;
    recommendedPresets: {
        random: number
    }
}