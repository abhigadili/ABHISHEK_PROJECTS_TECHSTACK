declare module '*.json' {
  const value: unknown;
  export default value;
}

// Explicit declarations for useUiConfig JSON imports (path alias and relative)
declare module '@/shared/config/currency-map.json' {
  const value: unknown;
  export default value;
}
declare module '@/shared/config/mgm/config.json' {
  const value: unknown;
  export default value;
}
declare module '../shared/config/currency-map.json' {
  const value: unknown;
  export default value;
}
declare module '../shared/config/mgm/config.json' {
  const value: unknown;
  export default value;
}
