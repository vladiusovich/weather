export interface BaseSeederType {
    name: string;
    /** Must be safe to run again: startup can be retried */
    run(): Promise<void>;
}
