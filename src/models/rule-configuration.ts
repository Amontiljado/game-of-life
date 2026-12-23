export interface RuleConfiguration {
    name: string;
    rule: string;
    default?: boolean;
    recommendedPresets: {
        random: number
    }
}

export type RuleConfigurationGroups = Record<string, RuleConfiguration[]>;