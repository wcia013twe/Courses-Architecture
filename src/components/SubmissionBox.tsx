import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  FileText,
  Link as LinkIcon,
  Upload,
  X,
  FileVideo,
  FileType,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { TaskSubmission, SubmissionType } from '@/types/platform';

interface SubmissionBoxProps {
  onSubmit: (submission: TaskSubmission) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  allowedTypes?: SubmissionType[];
  existingSubmission?: TaskSubmission;
}

type TabType = 'text' | 'url' | 'file';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_FILE_TYPES = {
  pdf: ['application/pdf'],
  video: ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'],
};

export function SubmissionBox({
  onSubmit,
  onCancel,
  isSubmitting = false,
  allowedTypes = ['text', 'url', 'file'],
  existingSubmission
}: SubmissionBoxProps) {
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    if (existingSubmission) {
      return existingSubmission.type === 'text' ? 'text'
           : existingSubmission.type === 'url' ? 'url'
           : 'file';
    }
    return allowedTypes.includes('text') ? 'text'
         : allowedTypes.includes('url') ? 'url'
         : 'file';
  });

  const [textContent, setTextContent] = useState(existingSubmission?.textContent || '');
  const [urlInput, setUrlInput] = useState(existingSubmission?.url || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [urlError, setUrlError] = useState('');
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: TabType; label: string; icon: React.ElementType; enabled: boolean }[] = [
    { id: 'text', label: 'Text Entry', icon: FileText, enabled: allowedTypes.includes('text') },
    { id: 'url', label: 'Website URL', icon: LinkIcon, enabled: allowedTypes.includes('url') },
    { id: 'file', label: 'File Upload', icon: Upload, enabled: allowedTypes.includes('file') },
  ];

  const validateUrl = (url: string): boolean => {
    setUrlError('');
    if (!url.trim()) {
      setUrlError('Please enter a URL');
      return false;
    }

    try {
      const urlObj = new URL(url);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        setUrlError('URL must start with http:// or https://');
        return false;
      }
      return true;
    } catch {
      setUrlError('Please enter a valid URL (e.g., https://example.com)');
      return false;
    }
  };

  const validateFile = (file: File): boolean => {
    setFileError('');

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      setFileError(`File size must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      return false;
    }

    // Check file type
    const isPdf = ALLOWED_FILE_TYPES.pdf.includes(file.type);
    const isVideo = ALLOWED_FILE_TYPES.video.includes(file.type);

    if (!isPdf && !isVideo) {
      setFileError('Only PDF and video files (MP4, MOV, AVI, MKV) are allowed');
      return false;
    }

    return true;
  };

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = () => {
    let submission: TaskSubmission | null = null;

    if (activeTab === 'text') {
      if (!textContent.trim()) {
        return;
      }
      submission = {
        type: 'text',
        textContent: textContent.trim(),
      };
    } else if (activeTab === 'url') {
      if (!validateUrl(urlInput)) {
        return;
      }
      submission = {
        type: 'url',
        url: urlInput.trim(),
      };
    } else if (activeTab === 'file') {
      if (!selectedFile) {
        setFileError('Please select a file');
        return;
      }
      submission = {
        type: 'file',
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
        // In real implementation, this would upload to Supabase Storage
        // For now, we'll store the file object reference
        fileUrl: URL.createObjectURL(selectedFile),
      };
    }

    if (submission) {
      onSubmit(submission);
    }
  };

  const canSubmit = () => {
    if (activeTab === 'text') return textContent.trim().length > 0;
    if (activeTab === 'url') return urlInput.trim().length > 0 && !urlError;
    if (activeTab === 'file') return selectedFile !== null && !fileError;
    return false;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return FileType;
    if (type.includes('video')) return FileVideo;
    return Upload;
  };

  return (
    <div className="space-y-4 border border-border rounded-lg bg-card">
      {/* Tabs */}
      <div className="flex border-b border-border">
        {tabs.filter(tab => tab.enabled).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2",
              activeTab === tab.id
                ? "border-gold text-gold bg-gold/5"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {/* Text Entry Tab */}
        {activeTab === 'text' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              Enter your submission
            </label>
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Describe what you did, paste links, or provide detailed proof of completion..."
              className="w-full p-3 rounded-lg border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent min-h-[150px]"
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground">
              {textContent.length} characters
            </p>
          </div>
        )}

        {/* Website URL Tab */}
        {activeTab === 'url' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              Website URL
            </label>
            <div className="space-y-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setUrlError('');
                }}
                onBlur={() => urlInput && validateUrl(urlInput)}
                placeholder="https://example.com"
                className={cn(
                  "w-full p-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent",
                  urlError ? "border-red-500" : "border-input"
                )}
                disabled={isSubmitting}
              />
              {urlError && (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  {urlError}
                </div>
              )}
              {!urlError && urlInput && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  Valid URL
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Enter the full URL including http:// or https://
            </p>
          </div>
        )}

        {/* File Upload Tab */}
        {activeTab === 'file' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              Upload File
            </label>

            {!selectedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all",
                  isDragging
                    ? "border-gold bg-gold/5"
                    : "border-border hover:border-gold/50 hover:bg-muted/50"
                )}
              >
                <Upload className={cn(
                  "w-10 h-10 mx-auto mb-3 transition-colors",
                  isDragging ? "text-gold" : "text-muted-foreground"
                )} />
                <p className="text-sm font-medium mb-1">
                  {isDragging ? 'Drop file here' : 'Click to upload or drag and drop'}
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF or Video (MP4, MOV, AVI, MKV) up to 100MB
                </p>
              </div>
            ) : (
              <div className="border border-border rounded-lg p-4 bg-muted/50">
                <div className="flex items-start gap-3">
                  {(() => {
                    const FileIcon = getFileIcon(selectedFile.type);
                    return <FileIcon className="w-8 h-8 text-gold flex-shrink-0" />;
                  })()}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)} • {selectedFile.type}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    disabled={isSubmitting}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileInputChange}
              accept=".pdf,video/*"
              className="hidden"
            />

            {fileError && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="w-4 h-4" />
                {fileError}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 px-4 pb-4 border-t border-border pt-4">
        <Button
          variant="gold"
          onClick={handleSubmit}
          disabled={!canSubmit() || isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Submitting...' : 'Submit for Review'}
        </Button>
        <Button
          variant="ghost"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
