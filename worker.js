// worker.js
const Queue = require('bull');

const myQueue = new Queue('emailQueue', {
  redis: { port: 6379, host: '127.0.0.1' }
});

// Tentukan concurrency (berapa job paralel bisa diproses)
const CONCURRENCY = 2;

myQueue.process(CONCURRENCY, async (job) => {
  console.log('Processing job', job.id, job.data);
  // Simulasi task (mis. kirim email, resize image)
  await new Promise(r => setTimeout(r, 1000));

  // Simulasi kemungkinan gagal acak (untuk melihat retry)
  if (Math.random() < 0.2) {
    // throw akan menandai job sebagai failed dan memicu retry jika attempts > 0
    throw new Error('random fail (simulasi)');
  }

  console.log('Done job', job.id);
  return { result: 'ok' };
});

// Events: completed, failed, stalled
myQueue.on('completed', (job, result) => {
  console.log(`Completed ${job.id}`);
});

myQueue.on('failed', (job, err) => {
  console.log(`Failed ${job.id}: ${err.message}`);
});

myQueue.on('stalled', jobId => {
  console.log('Stalled job', jobId);
});

// Jika mau menutup worker dengan rapi:
function shutdown() {
  console.log('Shutdown worker...');
  myQueue.close().then(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
