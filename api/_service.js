const { NewsService } = require('../src/newsService');

let sharedService = null;
let initPromise = null;

async function getNewsService() {
  if (!sharedService) {
    sharedService = new NewsService();
  }
  if (!initPromise) {
    initPromise = sharedService.init().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return sharedService;
}

module.exports = {
  getNewsService
};
