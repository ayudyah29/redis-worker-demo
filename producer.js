// producer.js
const Queue = require('bull');

// Nama queue: 'emailQueue'. Konfigurasi Redis default: localhost:6379
const myQueue = new Queue('emailQueue', {
  redis: { port: 6379, host: '127.0.0.1' }
});

async function addJob() {
  try {
    const job = await myQueue.add(
      { to: 'user@example.com', subject: 'Halo', body: 'Isi email contoh' },
      {
        attempts: 3,      // jumlah percobaan jika gagal
        backoff: 5000,    // jeda 5000 ms sebelum retry
        removeOnComplete: true,  // hapus job setelah selesai
        priority: 2       // angka lebih kecil = prioritas lebih tinggi
      }
    );
    console.log('Job added', job.id);
  } catch (err) {
    console.error('Gagal menambahkan job:', err);
  }
}

addJob().then(() => {
  // tutup koneksi queue agar proses exit bersih
  setTimeout(() => process.exit(0), 500);
});
