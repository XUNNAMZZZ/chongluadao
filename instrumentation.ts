export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureInitialIngest } = await import('./lib/threat-ingestor')
    void ensureInitialIngest()
  }
}
