export {Config, inject} from './config.mjs';
export const name = 'auto-model-router';

// Keep the public plugin identity stable so saved settings survive upgrades.
// An inherited non-volatile runtime path restarts this entry on a new generation.
export async function apply(ctx, config) {
  const runtime = await import(new URL(config.runtime, import.meta.url).href);
  return runtime.apply(ctx, config);
}
