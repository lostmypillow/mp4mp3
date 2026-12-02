import { Request, Response, NextFunction, Router } from 'express'
import { sseEmitter } from '../../lib/sse.js'
import {
    DeleteObjectCommand,
} from '@aws-sdk/client-s3'
import { internalS3Client } from '../../lib/s3Client.js'
import { minioEventsQueue } from '../../queue.js'

let inputPath: string, outputPath: string, bucketName: string, objectKey: string
const ConvertRouterV2: Router = Router()

const MAX_FILE_SIZE_BYTES =
    Number(process.env.MAX_FILE_SIZE || 600) * 1024 * 1024

function normalizeS3Events(req: Request, res: Response, next: NextFunction) {
    const body = req.body

    if (body?.Records?.[0]?.s3) {
        const s3Record = body.Records[0].s3

        // Normalize payload structure to mirror EventBridge
        req.body = {
            detail: {
                bucket: {
                    name: s3Record.bucket.name,
                },
                object: {
                    key: decodeURIComponent(
                        s3Record.object.key.replace(/\+/g, ' ')
                    ),
                    size: s3Record.object.size,
                },
            },
        }
    }

    next()
}

ConvertRouterV2.post(
    '/events',
    normalizeS3Events,
    async (req: Request, res: Response) => {
        try {
            const event = req.body
            const detail = event.detail

            if (!detail || !detail.bucket || !detail.object) {
                console.error('Invalid EventBridge payload')
                return res.status(400).send('Invalid EventBridge payload')
            }

            bucketName = detail.bucket.name
            objectKey = detail.object.key
            const objectSize = detail.object.size

            if (!bucketName || !objectKey) {
                return res
                    .status(200)
                    .send('Ignored: Missing bucket or object key')
            }
            if (!objectKey.toLowerCase().endsWith('.mp4')) {
                return res.status(200).send('Ignored: Not an MP4 file')
            }
            if (
                objectSize > MAX_FILE_SIZE_BYTES &&
                process.env.VITE_IS_AWS === 'true'
            ) {
                console.warn(
                    `File ${objectKey} rejected. Size (${objectSize} bytes) exceeds limit.`
                )

                try {
                    await internalS3Client.send(
                        new DeleteObjectCommand({
                            Bucket: bucketName,
                            Key: objectKey,
                        })
                    )
                    console.log(
                        `Successfully deleted oversized file: ${objectKey}`
                    )
                } catch (deleteErr) {
                    console.error(
                        `Failed to delete oversized file ${objectKey}:`,
                        deleteErr
                    )
                }
                return
            }

            console.log(
                `File size is ${objectSize} bytes. Proceeding with conversion for ${objectKey}.`
            )

            const uuid = req.body?.detail?.object?.key?.split('/')[0]

            const job = await minioEventsQueue.add(uuid, {
                uuid,
                bucketName,
                objectKey,
            })

            res.status(200).send(`OK. Job ID ${job.id}`)
        } catch (err: any) {
            console.error(
                `Failed to process ${objectKey}:`,
                err?.message || err
            )

            res.status(500).json({
                error: err?.message || 'Conversion event processing failed',
            })
        }
    }
)

export default ConvertRouterV2
