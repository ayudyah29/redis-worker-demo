const Queue = require('bull');
const imageQueue = new Queue('image', { redis: { host:'127.0.0.1', port:6379 }});

imageQueue.process(async job => {
  console.log('🖼️ Processing image job', job.id, job.data);
  // Simulasi proses berat
  await new Promise(r => setTimeout(r, 1500));
  console.log('✅ Image processed', job.id);
  return { status: 'ok' };
});

// Event listener
imageQueue.on('failed', (job, err) => console.log('❌ Image job failed', job.id, err.message));
imageQueue.on('completed', job => console.log('🎯 Image job completed', job.id));
