import { VisuallyHiddenInput } from './VisuallyHiddenInput.tsx'
import type { ChangeEvent } from 'react'

export default function UploadButton({
    handleFileSelect,
}: {
    handleFileSelect: (event: ChangeEvent<HTMLInputElement>) => void
}) {
    return (

            <label className="button primary shrink-0 relative">
                <i>cloud_upload</i>
                <span>上傳 MP4</span>
                <VisuallyHiddenInput
                    type="file"
                    onChange={handleFileSelect}
                    accept="video/mp4"
                />
            </label>

    )
}
