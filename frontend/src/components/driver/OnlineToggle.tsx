import { Power } from 'lucide-react';
import { Button } from '../ui/Button';

export default function OnlineToggle({ isOnline, onToggle, disabled }: { isOnline: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <Button variant={isOnline ? 'primary' : 'secondary'} icon={<Power size={16} />} onClick={onToggle} disabled={disabled}>
      {isOnline ? 'Online' : 'Offline'}
    </Button>
  );
}
