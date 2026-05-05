"use client"

import { useState, useRef } from "react"
import { Upload, File as FileIcon, CheckCircle, AlertCircle, X } from "lucide-react"

interface UploadPDFProps {
    onFileChange?: (file: File | null) => void;
    /** Called when the panel should close (e.g. after success, or via X button) */
    onClose?: () => void;
}

export default function UploadPDF({ onFileChange, onClose }: UploadPDFProps) {
    const [file, setFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0] || null;
        setFile(selectedFile);
        setStatus("idle");
        if (onFileChange) {
            onFileChange(selectedFile);
        }
    }

    const uploadFile = async () => {
        if (!file) return;
        
        setIsUploading(true);
        setStatus("idle");
        const formData = new FormData()
        formData.append("file", file)

        try {
            const response = await fetch("http://127.0.0.1:8000/upload", {
                method: "POST",
                body: formData
            });
            
            if (response.ok) {
                setStatus("success");
                // Close popover after 1.2 s so user sees the success tick
                if (onClose) setTimeout(onClose, 1200);
            } else {
                setStatus("error");
            }
        } catch (error) {
            console.error(error);
            setStatus("error");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl transition-colors">
            {/* Panel header */}
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    Upload Document
                </h2>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors"
                        title="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
            
            <div className="flex flex-col gap-2">
                <div 
                    className={`border-2 border-dashed rounded-lg p-3 text-center transition-colors cursor-pointer
                        ${file ? 'border-teal-500/50 bg-teal-50/50 dark:bg-teal-900/10' : 'border-gray-300 dark:border-gray-700 hover:border-teal-400 dark:hover:border-teal-600'}
                    `}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileSelect}
                        className="hidden"
                        ref={fileInputRef}
                    />
                    
                    {file ? (
                        <div className="flex flex-col items-center gap-1">
                            <FileIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-[200px]">
                                {file.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-1">
                                <Upload className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            </div>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                Click to browse or drag and drop
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={uploadFile}
                        disabled={!file || isUploading}
                        className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg font-medium text-xs transition-all
                            ${!file || isUploading 
                                ? 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600 cursor-not-allowed' 
                                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'}
                        `}
                    >
                        {isUploading ? (
                            <>
                                <span className="animate-spin w-3 h-3 border-2 border-current border-t-transparent rounded-full" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Upload className="w-3 h-3" />
                                Process Document
                            </>
                        )}
                    </button>
                    
                    {status === "success" && (
                        <div className="text-green-600 dark:text-green-400" title="Success">
                            <CheckCircle className="w-4 h-4" />
                        </div>
                    )}
                    {status === "error" && (
                        <div className="text-red-500 dark:text-red-400" title="Error uploading">
                            <AlertCircle className="w-4 h-4" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}