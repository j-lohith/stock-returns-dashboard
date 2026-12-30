import React, { useCallback, useRef, useState } from 'react';
import { FileSpreadsheet, FileText, UploadCloud } from 'lucide-react';
import styles from './fileDropzone.module.scss';

const ACCEPT_ATTR = '.xlsx,.xls,.csv,.docx,.doc';

const FileDropzone = React.memo(function FileDropzone({ onFileSelected, disabled = false }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleBrowseClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  const handleFileChange = useCallback(
    (event) => {
      const file = event.target.files?.[0];
      if (file) {
        onFileSelected(file);
        event.target.value = '';
      }
    },
    [onFileSelected]
  );

  const handleDragOver = useCallback(
    (event) => {
      event.preventDefault();
      if (!disabled) setIsDragging(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = event.dataTransfer.files?.[0];
      if (file) {
        onFileSelected(file);
      }
    },
    [disabled, onFileSelected]
  );

  return (
    <div
      className={styles.container}
      data-dragging={isDragging}
      data-disabled={disabled}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleBrowseClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleBrowseClick();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        onChange={handleFileChange}
        hidden
      />
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topCenter}>
            <UploadCloud size={26} />
          </div>
        </div>
        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <strong>
              {disabled ? 'Processing market data file...' : 'Drop your closing-price file here, or click to browse'}
            </strong>
            <p>
              Expects a Date column plus Stock A–D closing prices. Sorted oldest → newest automatically.
            </p>
          </div>
        </div>
        <div className={styles.bottomRow}>
          <div className={styles.bottomCenter}>
            <span>
              <FileSpreadsheet size={13} /> .xlsx / .xls / .csv
            </span>
            <span>
              <FileText size={13} /> .docx / .doc
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default FileDropzone;
