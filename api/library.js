// Exact-route handler for /api/library (and /api/library/).
// The catch-all at api/library/[...path].js only matches with at least one
// path segment, so the bare entry path is routed here instead. Same handler.
export { default } from './library/[...path].js';
