// Prefixes an absolute app path with the deploy base (e.g. "/astral-defender/" on GitHub Pages)
const withBase = (path: string) => __BASE_PATH__.replace(/\/$/, '') + path

export default withBase
