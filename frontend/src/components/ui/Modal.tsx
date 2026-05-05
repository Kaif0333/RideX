import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button className="absolute inset-0" aria-label="Close modal" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-lg rounded-2xl p-5"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 32, opacity: 0 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
