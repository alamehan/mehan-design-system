/** Image files imported by the Studio resolve to a URL (inlined in the single-file build). */
declare module '*.webp' {
  const src: string;
  export default src;
}
