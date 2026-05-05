import { useState } from 'react';
import toast from 'react-hot-toast';
import { createPaymentIntent } from '../../api/payments.api';
import { rateRide } from '../../api/rides.api';
import { useRideStore } from '../../store/rideStore';
import { money } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { RatingModal } from './RatingModal';
import { StripeForm } from '../payment/StripeForm';
import { WalletDisplay } from '../payment/WalletDisplay';

export default function ActiveRideOverlay({ rideId, onDone }: { rideId: string; onDone: () => void }) {
  const { payment, setPayment } = useRideStore();
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);

  async function loadPayment() {
    setLoadingPayment(true);
    try {
      const result = await createPaymentIntent(rideId);
      setPayment({ clientSecret: result.clientSecret, amount: result.payment.amount, payment: result.payment });
    } catch {
      toast.error('Payment could not be initialized. Check Stripe credentials.');
    } finally {
      setLoadingPayment(false);
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-black">Ride completed</h3>
      {payment ? (
        <>
          <WalletDisplay amount={payment.amount} />
          <StripeForm clientSecret={payment.clientSecret} amount={payment.amount} onSuccess={() => setRatingOpen(true)} />
        </>
      ) : (
        <Button className="w-full" onClick={() => void loadPayment()} disabled={loadingPayment}>{loadingPayment ? 'Preparing payment...' : 'Pay securely'}</Button>
      )}
      <Button variant="secondary" className="w-full" onClick={() => setRatingOpen(true)}>Rate ride</Button>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Final fare {payment ? money(payment.amount) : 'will appear after Stripe creates the intent'}.</p>
      {ratingOpen && (
        <RatingModal
          onClose={() => {
            setRatingOpen(false);
            onDone();
          }}
          onSubmit={async (score, comment) => {
            await rateRide(rideId, score, comment);
            toast.success('Rating saved');
          }}
        />
      )}
    </div>
  );
}
