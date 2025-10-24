const Queue = require('bull');
const imageQueue = new Queue('image', { redis: { host:'127.0.0.1', port:6379 }});
const notifyQueue = new Queue('notify', { redis: { host:'127.0.0.1', port:6379 }});

notifyQueue.process(async job => {
  const { afterJobId } = job.data;

  // Ambil job dependency dari queue image
  const dep = await imageQueue.getJob(afterJobId);

  // Tunggu sampai job image selesai
  while(dep && (await dep.getState()) !== 'completed') {
    console.log('⏳ Waiting for image job', afterJobId);
    await new Promise(r => setTimeout(r, 1000));
  }

  console.log('📨 Notify: image job finished:', afterJobId);
  console.log('✨ Sending notification to user...');
});

// Event listener
notifyQueue.on('failed', (job, err) => console.log('❌ Notify job failed', job.id, err.message));
