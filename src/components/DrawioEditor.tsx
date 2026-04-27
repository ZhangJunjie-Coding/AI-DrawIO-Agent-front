'use client';

import { DrawIoEmbed, DrawIoEmbedRef } from 'react-drawio';
import { useRef, useState, useEffect, useCallback } from 'react';

/**
 * Normalize draw.io XML before loading:
 * - Ensure <mxGraphModel> has reasonable page/scale attributes
 * - Prevent extreme zoom levels caused by missing or extreme attribute values
 */
function normalizeDrawioXml(xml: string): string {
  // If the XML contains <mxGraphModel>, ensure it has reasonable attributes
  if (!xml.includes('<mxGraphModel')) return xml;

  return xml.replace(/<mxGraphModel([^>]*)>/, (match, attrs: string) => {
    let normalized = attrs;

    // Ensure page="1" for proper page-mode rendering
    if (!normalized.includes('page=')) {
      normalized += ' page="1"';
    }
    // Ensure pageScale="1" to prevent zoom distortion
    if (!normalized.includes('pageScale=')) {
      normalized += ' pageScale="1"';
    }
    // Ensure reasonable page dimensions (A4 landscape)
    if (!normalized.includes('pageWidth=')) {
      normalized += ' pageWidth="1169"';
    }
    if (!normalized.includes('pageHeight=')) {
      normalized += ' pageHeight="827"';
    }

    return `<mxGraphModel${normalized}>`;
  });
}

export default function DrawioEditor() {
  const [imgData, setImgData] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const drawioRef = useRef<DrawIoEmbedRef>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const pendingXmlRef = useRef<string | null>(null);

  // Load XML into the editor, with queue support for when editor isn't ready yet
  const loadXmlIntoEditor = useCallback((xml: string) => {
    const normalizedXml = normalizeDrawioXml(xml.trim());

    if (!isEditorReady || !drawioRef.current) {
      // Queue the XML for when the editor becomes ready
      pendingXmlRef.current = normalizedXml;
      console.log('Editor not ready, queuing XML for later load');
      return;
    }

    console.log('Loading XML into Draw.io editor, length:', normalizedXml.length);
    try {
      drawioRef.current.load({
        xml: normalizedXml,
        autosave: true,
      });
    } catch (err) {
      console.error('Error loading XML into Draw.io:', err);
    }
  }, [isEditorReady]);

  // Listen for XML update events from ChatSidebar
  useEffect(() => {
    const handleUpdateXml = (event: any) => {
      const xml = event.detail;
      if (xml) {
        loadXmlIntoEditor(xml);
      }
    };

    window.addEventListener('drawio-update-xml', handleUpdateXml);
    return () => {
      window.removeEventListener('drawio-update-xml', handleUpdateXml);
    };
  }, [loadXmlIntoEditor]);

  // When the editor becomes ready, load any pending XML
  useEffect(() => {
    if (isEditorReady && pendingXmlRef.current) {
      const xml = pendingXmlRef.current;
      pendingXmlRef.current = null;
      // Small delay to ensure iframe dimensions are stable after init
      setTimeout(() => {
        loadXmlIntoEditor(xml);
      }, 300);
    }
  }, [isEditorReady, loadXmlIntoEditor]);

  const handleExport = () => {
    setIsExporting(true);
    if (drawioRef.current) {
      drawioRef.current.exportDiagram({
        format: 'xmlsvg'
      });
    }
    // Reset exporting state after a short delay
    setTimeout(() => setIsExporting(false), 1000);
  };

  return (
    <div className="flex flex-col w-full h-full bg-white dark:bg-zinc-950">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-blue-600 dark:text-blue-400"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">画布编辑器</h2>
            <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
              <span className="flex h-1.5 w-1.5 rounded-full bg-green-500"></span>
              实时保存已开启
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
          </button>
          <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 mx-1" />
          <button
            onClick={handleExport}
            disabled={isExporting}
            className={`
              relative overflow-hidden px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl
              hover:shadow-lg transition-all text-xs font-bold flex items-center gap-2 active:scale-95 disabled:opacity-70
            `}
          >
            {isExporting ? (
              <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
            )}
            {isExporting ? '导出中...' : '导出 SVG'}
          </button>
        </div>
      </div>

      {/* Draw.io Embed Container */}
      <div className="flex-1 relative bg-[#f8f9fa] dark:bg-zinc-950">
        <DrawIoEmbed
            ref={drawioRef}
            onLoad={() => {
              setIsEditorReady(true);
            }}
            onExport={(data) => {
              setImgData(data.data);
              setIsExporting(false);
            }}
            urlParameters={{
              ui: 'kennedy',
              spin: true,
              libraries: true,
              saveAndExit: false,
              noExitBtn: true,
              lang: 'zh',
            }}
            configuration={{
              grid: false,
              pageVisible: false,
              backgroundColor: '#ffffff',
              autosave: true,
              resize: true,
            }}
        />
      </div>

      {/* Export Preview Modal-like Overlay */}
      {imgData && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-black/20 backdrop-blur-[2px] animate-fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">导出预览</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const blob = new Blob([imgData], { type: 'image/svg+xml' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `diagram-${Date.now()}.svg`;
                    link.click();
                  }}
                  className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
                >
                  下载文件
                </button>
                <button
                  onClick={() => setImgData(null)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>
            <div className="p-8 flex items-center justify-center bg-zinc-50 dark:bg-black/50 min-h-[300px]">
              <div
                className="max-w-full max-h-[400px] overflow-auto drop-shadow-xl"
                dangerouslySetInnerHTML={{ __html: imgData }}
              />
            </div>
            <div className="px-6 py-3 bg-zinc-50 dark:bg-zinc-800/50 flex justify-between items-center">
              <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-widest">SVG Vector Format</span>
              <span className="text-[10px] font-medium text-zinc-400">点击背景可关闭</span>
            </div>
          </div>
          {/* Clickable backdrop to close */}
          <div className="absolute inset-0 -z-10" onClick={() => setImgData(null)} />
        </div>
      )}
    </div>
  );
}
