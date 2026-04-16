// logger.js: Strukturiertes Logging mit Timestamp und Level
const LEVELS = { info: '🔵', warn: '🟡', error: '🔴', success: '🟢' }
export const logger = (message, level = 'info') => {
  const time = new Date().toISOString().replace('T', ' ').slice(0, 19)
  console.log(`${LEVELS[level] || LEVELS.info} [${time}] ${message}`)
}
