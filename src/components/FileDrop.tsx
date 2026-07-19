import { useRef, useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';

interface FileDropProps {
  label: string;
  eyebrow: string;
  file: File | null;
  onFile: (file: File | null) => void;
  accept?: string;
}

export function FileDrop({ label, eyebrow, file, onFile, accept = '.pdf,.txt' }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const takeFile = (next?: File) => {
    if (!next) return;
    const allowed = next.type === 'application/pdf' || next.type === 'text/plain' || /\.(pdf|txt)$/i.test(next.name);
    if (!allowed) return;
    onFile(next);
  };

  return (
    <div
      className={`file-drop ${dragging ? 'file-drop--active' : ''} ${file ? 'file-drop--ready' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        takeFile(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(event) => takeFile(event.target.files?.[0])}
      />
      {file ? (
        <>
          <div className="file-drop__icon file-drop__icon--ready"><FileText size={19} /></div>
          <div className="file-drop__copy">
            <span>{eyebrow}</span>
            <strong title={file.name}>{file.name}</strong>
            <small>{Math.max(1, Math.round(file.size / 1024))} KB · ready to read</small>
          </div>
          <button type="button" className="icon-button" aria-label={`Remove ${label}`} onClick={() => onFile(null)}><X size={16} /></button>
        </>
      ) : (
        <button type="button" className="file-drop__empty" onClick={() => inputRef.current?.click()}>
          <span className="file-drop__icon"><UploadCloud size={19} /></span>
          <span className="file-drop__copy">
            <span>{eyebrow}</span>
            <strong>{label}</strong>
            <small>PDF or text · drop or browse</small>
          </span>
        </button>
      )}
    </div>
  );
}
