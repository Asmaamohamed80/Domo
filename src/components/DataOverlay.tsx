import { motion, AnimatePresence } from 'framer-motion';
import { X, FileSpreadsheet } from 'lucide-react';
import { FileData } from '@/types/app';

interface DataOverlayProps {
  show: boolean;
  data: FileData | null;
  onClose: () => void;
}

const DataOverlay = ({ show, data, onClose }: DataOverlayProps) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[90] bg-background/80 backdrop-blur-md flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Header */}
          <div className="glass-strong flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-primary" />
              <span className="font-display text-sm font-semibold">
                {data?.name || 'No Data'}
              </span>
              {data && (
                <span className="text-[10px] text-muted-foreground">
                  ({data.rows.length} rows × {data.headers.length} cols)
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg glass flex items-center justify-center hover:bg-muted transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto p-4">
            {data ? (
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    {data.headers.map((h, i) => (
                      <th
                        key={i}
                        className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-semibold px-3 py-2 border-b border-border sticky top-0 glass-strong"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, ri) => (
                    <tr key={ri} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 text-foreground/80">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                <FileSpreadsheet size={40} className="opacity-40" />
                <p className="text-sm">No data loaded. Import a CSV or Excel file.</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DataOverlay;
