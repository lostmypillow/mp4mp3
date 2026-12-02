import { useState, useCallback, useEffect, useRef } from 'react'
export default function DownloadItem({ file }: { file: File }) {
    const uploadedFileRef = useRef<File | null>(null)
    const [isUploading, setIsUploading] = useState<boolean>(false)
    const [progress, setProgress] = useState<number>(0)
    const [error, setError] = useState<string | null>(null)
    const [fileKey, setFileKey] = useState('')
    const [isProcessing, setIsProcessing] = useState<boolean>(false)
    const [downloadUrl, setDownloadUrl] = useState<string>('')
    const [progressType, setProgressType] = useState('determinate')
    const uploadFile: (file: File) => Promise<void> = useCallback(
        async (file: File) => {
            setIsUploading(true)
            setProgress(0)
            setError(null)
            setFileKey('')
            setDownloadUrl('')
            setIsProcessing(false)

            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/upload`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            filename: file.name,
                            contentType: file.type,
                        }),
                    }
                )

                if (!response.ok) {
                    const data = await response.json()
                    throw new Error(data.error || 'Failed to get upload URL')
                }

                const { url, key } = await response.json()
                setFileKey(key)

                await new Promise<void>((resolve, reject) => {
                    const xhr = new XMLHttpRequest()

                    xhr.upload.addEventListener('progress', (event) => {
                        if (event.lengthComputable) {
                            const pct = Math.round(
                                (event.loaded / event.total) * 50
                            )
                            setProgress(pct)
                        }
                    })

                    xhr.addEventListener('load', () => {
                        if (xhr.status >= 200 && xhr.status < 300) {
                            resolve()
                        } else {
                            reject(
                                new Error(
                                    `Upload failed with status ${xhr.status}`
                                )
                            )
                        }
                    })

                    xhr.addEventListener('error', () =>
                        reject(new Error('Upload failed'))
                    )

                    xhr.open('PUT', url)
                    xhr.setRequestHeader('Content-Type', file.type)
                    xhr.send(file)
                })

                setIsProcessing(true)
            } catch (e) {
                if (e instanceof Error) {
                    setError(e.message)
                } else {
                    setError('Unknown error occurred!')
                }
            } finally {
                setIsUploading(false)
            }
        },
        []
    )
    async function showNotification(): Promise<void> {
        if ('Notification' in window) {
            let permission: 'default' | 'denied' | 'granted' =
                Notification.permission

            if (permission !== 'granted' && permission !== 'denied') {
                permission = await Notification.requestPermission()
            }

            if (permission === 'granted') {
                new Notification('轉檔完成！', {
                    body: '可以下載 mp3 了！',
                    icon: '/logo.png',
                })
            }
        }
    }
    const applyCompletedDownload = async (
        downloadUrl: string,
        getIsActive: () => boolean
    ) => {
        if (getIsActive() && downloadUrl) {
            setDownloadUrl(downloadUrl)
            setIsProcessing(false)
            await showNotification()
        }
    }

    const fetchDownload = async (uuid: string) => {
        const res = await fetch(
            `${import.meta.env.VITE_API_URL}/download/?${new URLSearchParams({ uuid })}`
        )
        if (!res.ok && res.status !== 202) {
            throw new Error(`Download API failed: ${res.status}`)
        }
        return res
    }

    const pollDownloadEvery5Seconds = (
        uuid: string,
        getIsActive: () => boolean
    ): (() => void) => {
        setProgressType('indeterminate')
        let timerId: ReturnType<typeof setTimeout> | null = null

        const check = async () => {
            if (!getIsActive()) return

            try {
                const res = await fetchDownload(uuid)

                if (res.status === 200) {
                    const data = await res.json()
                    await applyCompletedDownload(data.url, getIsActive)
                    return
                }

                if (res.status === 202 && getIsActive()) {
                    timerId = setTimeout(check, 5000)
                }
            } catch (err) {
                if (getIsActive()) {
                    console.error('Polling failed:', err)
                    setError('Failed to fetch download link.')
                    setIsProcessing(false)
                }
            }
        }

        check()

        return () => {
            setProgressType('determinate')
            setProgress(100)
            if (timerId) clearTimeout(timerId)
        }
    }

    const startServerSentEvents = (
        uuid: string,
        getIsActive: () => boolean
    ): (() => void) => {
        const sseUrl = `/convert/stream?uuid=${uuid}`
        const eventSource = new EventSource(sseUrl)

        eventSource.onmessage = async (event) => {
            if (!getIsActive()) return

            try {
                const data = JSON.parse(event.data)

                if (data.progress !== undefined) {
                    setProgress(50 + Math.round(data.progress * 50))

                    if (data.progress >= 1) {
                        eventSource.close()

                        const res = await fetchDownload(uuid)
                        const downloadData = await res.json()
                        await applyCompletedDownload(
                            downloadData.url,
                            getIsActive
                        )
                    }
                }
            } catch (err) {
                if (getIsActive()) {
                    console.error('SSE Processing failed:', err)
                    setError('Failed to fetch download link.')
                    setIsProcessing(false)
                    eventSource.close()
                }
            }
        }

        eventSource.onerror = (err) => {
            console.error('SSE Error:', err)
            if (getIsActive()) {
                setError('Connection lost.')
                setIsProcessing(false)
            }
            eventSource.close()
        }

        return () => eventSource.close()
    }

    const pollServer = (
        fileKey: string,
        getIsActive: () => boolean
    ): (() => void) | undefined => {
        const uuid = fileKey.split('/').at(0)
        if (!uuid) return

        if (import.meta.env.VITE_IS_AWS === 'false') {
            return startServerSentEvents(uuid, getIsActive)
        }

        return pollDownloadEvery5Seconds(uuid, getIsActive)
    }

    const handleDownload = () => {
        if (!downloadUrl) return
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = fileKey?.split('/')?.at(1)?.replace('mp4', 'mp3') ?? ''
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    useEffect(() => {
        if (uploadedFileRef.current === file) return
        uploadedFileRef.current = file

        uploadFile(file)
    }, [file, uploadFile])
    useEffect(() => {
        let isActive = true
        let cleanup: (() => void) | undefined

        if (isProcessing && fileKey) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            cleanup = pollServer(fileKey, () => isActive)
        }

        return () => {
            isActive = false
            if (cleanup) cleanup()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isProcessing, fileKey])

    return (
        <>
            <li className="row" style={{ flex: 'none' }}>
                <i>video_file</i>
                <div className="max">
                    <div>
                        <span
                            className="inline-block truncate max-w-[140px] sm:max-w-xs md:max-w-none md:whitespace-normal align-bottom"
                            title={file.name}
                        >
                            {file.name}
                        </span>
                    </div>
                    <div>
                        <span className="font-bold">
                            處理狀態:{' '}
                            {isUploading
                                ? '上傳中...'
                                : isProcessing
                                  ? '轉檔中...'
                                  : downloadUrl !== ''
                                    ? '轉檔完成!'
                                    : error
                                      ? error
                                      : '待命'}{' '}
                        </span>
                    </div>
                </div>
                {progress === 100 ? (
                    <button
                        type="button"
                        className="transparent border"
                        onClick={handleDownload}
                        disabled={isUploading || isProcessing || !downloadUrl}
                    >
                        <i>download</i>
                        <span className="hidden md:block">下載 MP3 檔</span>
                    </button>
                ) : (
                    <div className="block md:hidden">
                        <progress
                            className="circle"
                            value={
                                progressType === 'indeterminate'
                                    ? undefined
                                    : progress
                            }
                            max={100}
                            aria-label="Upload video"
                        />
                    </div>
                )}
            </li>
                <progress
                    className="small hidden md:block w-full"
                    value={
                        progressType === 'indeterminate' ? undefined : progress
                    }
                    max={100}
                    aria-label="Upload video"
                />

            <hr />
        </>
    )
}
