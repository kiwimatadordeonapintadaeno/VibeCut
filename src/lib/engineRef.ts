import { VibeEngine } from './engine';

/** Shared, non-reactive handle to the live preview engine. */
export const engineRef: { current: VibeEngine | null } = { current: null };
