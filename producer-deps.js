const Queue = require('bull');

// Membuat dua queue terpisah: image & notify
const imageQueue = new Queue('image', { redis: { host:'127.0.0.1', port:6379 }});
const notifyQueue = new Queue('notify', { redis: { host:'127.0.0.1', port:6379 }});

async function run() {
  // Job utama: proses gambar
  const imgJob = await imageQueue.add(
    { imagePath: 'img1.png' },
    {
      priority: 2,      // makin kecil makin prioritas
      attempts: 3,      // retry max 3x
      backoff: 2000     // tunggu 2 detik sebelum retry
    }
  );
  console.log('Created image job', imgJob.id);

  // Job kedua: notifikasi, bergantung pada job pertama
  const notifyJob = await notifyQueue.add(
    { afterJobId: imgJob.id },
    { priority: 1 }
  );
  console.log('Created notify job', notifyJob.id);
}

run().then(()=> process.exit(0));
