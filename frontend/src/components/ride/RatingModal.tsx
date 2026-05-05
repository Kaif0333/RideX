import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function RatingModal({ onSubmit, onClose }: { onSubmit: (score: number, comment?: string) => Promise<void>; onClose: () => void }) {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    setSaving(true);
    try {
      await onSubmit(score, comment.trim() || undefined);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal onClose={onClose}>
      <h2 className="mb-4 text-2xl font-black">Rate this ride</h2>
      <div className="mb-4 flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} aria-label={`Rate ${value}`} onClick={() => setScore(value)}><Star fill={value <= score ? '#ff6b35' : 'none'} color="#ff6b35" /></button>
        ))}
      </div>
      <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Optional note" className="mb-4 min-h-24 w-full rounded-xl border bg-transparent p-3 outline-none" style={{ borderColor: 'var(--border)' }} />
      <Button className="w-full" onClick={() => void handleSubmit()} disabled={saving}>{saving ? 'Saving...' : 'Submit rating'}</Button>
    </Modal>
  );
}
