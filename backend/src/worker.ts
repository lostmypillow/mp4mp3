import { Worker } from 'bullmq'
import { QUEUE_NAME, SSE_CHANNEL, client } from './queue.js'
import { internalS3Client } from './lib/s3Client.js'
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import * as fs from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { convertMp4ToMp3 } from './lib/convertMp4ToMp3.js'

async function handleMinioObject(job) {
    const { uuid, bucketName, objectKey } = job.data
    const inputPath = `/tmp/input_${uuid}.mp4`
    const outputPath = `/tmp/output_${uuid}.mp3`
    console.time('Download S3 Object')
    const response = await internalS3Client.send(
        new GetObjectCommand({ Bucket: bucketName, Key: objectKey })
    )
    if (!response.Body) {
        throw new Error('S3 GetObject returned empty body')
    }
    await pipeline(
        response.Body as NodeJS.ReadableStream,
        fs.createWriteStream(inputPath)
    )
    console.timeEnd('Download S3 Object')

    console.time('FFmpeg Conversion')
    await convertMp4ToMp3(inputPath, outputPath, uuid, (progress) => {
        client
            .publish(
                SSE_CHANNEL,
                JSON.stringify({
                    uuid,
                    event: 'progress',
                    data: { progress },
                })
            )
            .catch((err) => {
                console.error('Failed to publish progress event:', err)
            })
    })
    console.timeEnd('FFmpeg Conversion')

    // 4. Construct valid output key replacing .mp4 with .mp3
    const outputKey = objectKey.replace(/\.mp4$/i, '.mp3')

    console.time('Upload MP3 to S3')
    await internalS3Client.send(
        new PutObjectCommand({
            Bucket: bucketName,
            Key: outputKey,
            Body: fs.createReadStream(outputPath),
            ContentType: 'audio/mpeg',
        })
    )
    console.timeEnd('Upload MP3 to S3')
    await client.publish(
        SSE_CHANNEL,
        JSON.stringify({
            uuid,
            event: 'complete',
            data: { progress: 1.0 },
        })
    )
}

const worker = new Worker(QUEUE_NAME, handleMinioObject, {
    connection: client,
    concurrency: 4,
})

worker.on("completed", (job) => {
  console.log(`Completed job ${job.id} (${job.data.key})`);
});

worker.on("failed", (job, err) => {
  console.error(`Failed job ${job?.id} (${job?.data?.key}): ${err.message}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, closing worker...`);
  await worker.close();
  await client.quit();
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));