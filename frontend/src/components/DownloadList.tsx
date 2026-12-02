import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import LinearProgress from '@mui/material/LinearProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'

interface DownloadListProps {
    downloadList: File[]
    progress: number
    handleDownload: () => void
    uploading: boolean
    isProcessing: boolean
    downloadUrl: string
    progressType: string
    error: string | null
}
import VideoFileIcon from '@mui/icons-material/VideoFile'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import CircularProgress from '@mui/material/CircularProgress'
export function DownloadList({
    downloadList,
    progress,
    handleDownload,
    uploading,
    isProcessing,
    downloadUrl,
    progressType,
    error,
}: DownloadListProps) {
    return (
        <List className="w-full">
            {downloadList.map((file: File) => (
                <>
                    <ListItem
                        secondaryAction={
                            progress === 100 ? (
                                <Button
                                    startIcon={<FileDownloadIcon />}
                                    onClick={handleDownload}
                                    disabled={
                                        uploading ||
                                        isProcessing ||
                                        !downloadUrl
                                    }
                                >
                                    <span className="hidden md:block">
                                        下載 MP3 檔
                                    </span>
                                </Button>
                            ) : (
                                <div className="block md:hidden">
                                    <CircularProgress
                                        variant={progressType}
                                        value={progress}
                                        aria-label="Upload video"
                                    />
                                </div>
                            )
                        }
                    >
                        <ListItemIcon>
                            <VideoFileIcon />
                        </ListItemIcon>
                        <ListItemText
                            className="flex-1"
                            primary={
                                <>
                                    <span
                                        className="inline-block truncate max-w-[140px] sm:max-w-xs md:max-w-none md:whitespace-normal align-bottom"
                                        title={file.name}
                                    >
                                        {file.name}
                                    </span>
                                </>
                            }
                            secondary={
                                <>
                                    <span className="font-bold">
                                        <span className="font-bold">
                                            處理狀態:{' '}
                                            {uploading
                                                ? '上傳中...'
                                                : isProcessing
                                                  ? '轉檔中...'
                                                  : downloadUrl !== ''
                                                    ? '轉檔完成!'
                                                    : error
                                                      ? error
                                                      : '待命'}{' '}
                                        </span>
                                    </span>{' '}
                                </>
                            }
                        />
                    </ListItem>{' '}
                    <div className="hidden md:block w-full flex-1">
                        <LinearProgress
                            className="w-full"
                            variant={progressType}
                            value={progress}
                            aria-label="Upload video"
                        />
                    </div>
                    <Divider />
                </>
            ))}
        </List>
    )
}
