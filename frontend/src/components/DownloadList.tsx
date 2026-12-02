import List from '@mui/material/List'

interface DownloadListProps {
    downloadList: File[]

}

import DownloadItem from './DownloadItem'
export function DownloadList({
    downloadList,

}: DownloadListProps) {
    return (
        <List className="w-full">
            {downloadList.map((file: File) => (
                <DownloadItem file={file} />
            ))}
        </List>
    )
}
