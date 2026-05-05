import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function BottomSheet({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="absolute bottom-0 left-0 right-0 z-30 max-h-[82vh] overflow-hidden rounded-t-3xl"
      style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}
      initial={{ y: '60%' }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
    >
      <div className="sheet-handle mt-3" />
      <div className="safe-bottom max-h-[75vh] overflow-y-auto px-5 pb-5">{children}</div>
    </motion.div>
  );
}
