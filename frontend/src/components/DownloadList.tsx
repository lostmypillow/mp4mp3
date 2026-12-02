interface DownloadListProps {
    downloadList: File[]
}

import DownloadItem from './DownloadItem'
export function DownloadList({ downloadList }: DownloadListProps) {
    return (
        <ul className="list w-full" style={{ flex: 'none' }}>
            {downloadList.map((file: File, index: number) => (
                <DownloadItem key={`${file.name}-${index}`} file={file} />
            ))}
        </ul>
    )
}
