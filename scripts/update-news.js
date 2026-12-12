const { NewsService } = require('../src/newsService');

async function main() {
  const service = new NewsService();
  await service.loadFromDisk();
  const state = await service.refreshAll({ reason: 'cli-daily-cron' });

  console.log(`[Daily Update] Edition: ${state.editionDate} (${state.timeZone})`);
  console.log(`[Daily Update] Mode: ${state.mode} | Feeds OK: ${state.stats.feedsSucceeded}/${state.stats.feedsAttempted}`);
  for (const [category, articles] of Object.entries(state.categories)) {
    console.log(`  - ${category}: ${articles.length} articles`);
  }
}

main().catch((err) => {
  console.error('[Daily Update] Failed:', err);
  process.exit(1);
});
