/**
 * Excel Handler Module
 * Handles Excel file upload/download with keyboard shortcuts
 */

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { IExcelHandlerProps } from './contracts';
import { ExcelService } from './excel.service';

const Controls = styled.div<{ $isVisible: boolean }>`
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
  display: ${props => props.$isVisible ? 'flex' : 'none'};
  gap: 15px;
  font-family: 'Open Sans', sans-serif;
  flex-wrap: nowrap;
  align-items: center;

  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 10px;
    right: 10px;
    top: 10px;
  }

  @media (max-width: 480px) {
    position: relative;
    top: 0;
    right: 0;
    width: 100%;
    justify-content: center;
    padding: 10px;
  }
`;

const ControlGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;

  &:not(:first-child) {
    margin-left: 15px;
    padding-left: 15px;
    border-left: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

const Button = styled.button`
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Open Sans', sans-serif;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  min-width: fit-content;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.5);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  /* Ensure text doesn't wrap */
  span {
    display: inline-block;
  }
`;

const FileInput = styled.input`
  display: none;
`;

const Toast = styled.div<{ $type: 'success' | 'error' | 'info' }>`
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: ${props => {
    switch (props.$type) {
      case 'success': return '#d4edda';
      case 'error': return '#f8d7da';
      default: return '#d1ecf1';
    }
  }};
  color: ${props => {
    switch (props.$type) {
      case 'success': return '#155724';
      case 'error': return '#721c24';
      default: return '#0c5460';
    }
  }};
  padding: 12px 20px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1100;
  animation: slideIn 0.3s ease;

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

export const ExcelHandler: React.FC<IExcelHandlerProps> = ({
  onDataImport,
  currentData,
  isVisible = false,
}) => {
  const [showControls, setShowControls] = useState(isVisible);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handle Excel download
  const handleDownloadExcel = () => {
    try {
      const blob = ExcelService.generateTemplate();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pmo_template_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Template downloaded successfully', 'success');
    } catch (error) {
      console.error('Download error:', error);
      showToast('Failed to download template', 'error');
    }
  };

  // Handle Excel upload
  const handleExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await ExcelService.parseExcelFile(file);
      onDataImport(data);
      showToast('Excel file imported successfully', 'success');
    } catch (error) {
      console.error('Upload error:', error);
      showToast('Failed to import Excel file', 'error');
    } finally {
      // Reset input
      if (excelInputRef.current) {
        excelInputRef.current.value = '';
      }
    }
  };

  // Handle JSON download
  const handleDownloadJson = () => {
    try {
      const jsonData = JSON.stringify(currentData, null, 2);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pmo_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('JSON exported successfully', 'success');
    } catch (error) {
      console.error('JSON export error:', error);
      showToast('Failed to export JSON', 'error');
    }
  };

  // Handle JSON upload
  const handleJsonUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Validate structure
      if (!data.version || !data.projectStatuses) {
        throw new Error('Invalid JSON structure');
      }

      onDataImport(data);
      showToast('JSON file imported successfully', 'success');
    } catch (error) {
      console.error('JSON import error:', error);
      showToast('Failed to import JSON file', 'error');
    } finally {
      // Reset input
      if (jsonInputRef.current) {
        jsonInputRef.current.value = '';
      }
    }
  };

  // Export current data to Excel
  const handleExportToExcel = () => {
    try {
      const blob = ExcelService.exportToExcel(currentData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pmo_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Data exported to Excel successfully', 'success');
    } catch (error) {
      console.error('Export error:', error);
      showToast('Failed to export data', 'error');
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl+Shift+E - Toggle Excel/JSON controls
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        e.preventDefault();
        setShowControls(prev => !prev);
        showToast(showControls ? 'Controls hidden' : 'Controls visible', 'info');
      }

      // Ctrl+Shift+D - Quick download template
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        handleDownloadExcel();
      }

      // Ctrl+Shift+J - Quick JSON export
      if (e.ctrlKey && e.shiftKey && e.key === 'J') {
        e.preventDefault();
        handleDownloadJson();
      }

      // Ctrl+Shift+X - Quick Excel export
      if (e.ctrlKey && e.shiftKey && e.key === 'X') {
        e.preventDefault();
        handleExportToExcel();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [showControls]);

  return (
    <>
      <Controls className="excel-controls" $isVisible={showControls}>
        <ControlGroup>
          <Button onClick={handleDownloadExcel} title="Download Excel Template (Ctrl+Shift+D)">
            📥 <span>Template</span>
          </Button>
          <Button onClick={() => excelInputRef.current?.click()} title="Upload Excel File">
            📤 <span>Upload Excel</span>
          </Button>
          <Button onClick={handleExportToExcel} title="Export to Excel (Ctrl+Shift+X)">
            💾 <span>Export Data</span>
          </Button>
          <FileInput
            ref={excelInputRef}
            type="file"
            accept=".xlsx,.xls,.xlsm"
            onChange={handleExcelUpload}
            id="excelUpload"
          />
        </ControlGroup>

        <ControlGroup>
          <Button onClick={handleDownloadJson} title="Download JSON (Ctrl+Shift+J)">
            ⬇️ <span>Export JSON</span>
          </Button>
          <Button onClick={() => jsonInputRef.current?.click()} title="Upload JSON File">
            ⬆️ <span>Upload JSON</span>
          </Button>
          <FileInput
            ref={jsonInputRef}
            type="file"
            accept=".json"
            onChange={handleJsonUpload}
            id="jsonUpload"
          />
        </ControlGroup>
      </Controls>

      {toast && (
        <Toast $type={toast.type}>
          {toast.message}
        </Toast>
      )}
    </>
  );
};