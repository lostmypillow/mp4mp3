import Button from '@mui/material/Button'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import { VisuallyHiddenInput } from './VisuallyHiddenInput.tsx'
import type { ChangeEvent } from 'react'
interface UploadButtonProps {
    handleFileSelect: (event: ChangeEvent<HTMLInputElement>) => void,
    uploading: boolean
}
export default function UploadButton(
    {handleFileSelect, uploading}:  UploadButtonProps
) {
    return (
        <div className="flex flex-col md:flex-row gap-2 items-center justify-center w-full">
            {' '}
            <Button
                component="label"
                role={undefined}
                variant="contained"
                tabIndex={-1}
                startIcon={<CloudUploadIcon />}
                className="shrink-0"
            >
                上傳 MP4
                <VisuallyHiddenInput
                    type="file"
                    onChange={handleFileSelect}
                    disabled={uploading}
                    accept="video/mp4"
                />
            </Button>
        </div>
    )
}
