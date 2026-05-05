import Stripe from 'stripe';
import { PaymentStatus, type Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { stripe } from '../../config/stripe';
import { AppError } from '../../utils/AppError';

export class PaymentsService {
  async createPaymentIntent(rideId: string, userId: string) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId }, include: { payment: true } });
    if (!ride) throw new AppError('Ride not found', 404, 'RIDE_NOT_FOUND');
    if (ride.riderId !== userId) throw new AppError('Unauthorized payment access', 403, 'PAYMENT_FORBIDDEN');
    if (ride.status !== 'COMPLETED') {
      throw new AppError('Payment can only be created for completed rides', 400, 'RIDE_NOT_COMPLETED');
    }

    if (ride.payment?.stripePaymentIntentId && ride.payment.status === PaymentStatus.PENDING) {
      const existingIntent = await stripe.paymentIntents.retrieve(ride.payment.stripePaymentIntentId);
      return { clientSecret: existingIntent.client_secret, payment: ride.payment };
    }

    const amountCents = Math.round((ride.actualFare ?? ride.totalFare) * 100);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: { rideId, userId },
      automatic_payment_methods: { enabled: true },
    });

    const payment = await prisma.payment.upsert({
      where: { rideId },
      create: {
        rideId,
        userId,
        stripePaymentIntentId: paymentIntent.id,
        amount: ride.actualFare ?? ride.totalFare,
        status: PaymentStatus.PENDING,
      },
      update: {
        stripePaymentIntentId: paymentIntent.id,
        amount: ride.actualFare ?? ride.totalFare,
        status: PaymentStatus.PENDING,
      },
    });

    return { clientSecret: paymentIntent.client_secret, payment };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch {
      throw new AppError('Invalid webhook signature', 400, 'INVALID_STRIPE_SIGNATURE');
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await this.markPaymentIntent(paymentIntent.id, PaymentStatus.COMPLETED, paymentIntent.payment_method_types[0]);
    }

    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await this.markPaymentIntent(paymentIntent.id, PaymentStatus.FAILED, paymentIntent.payment_method_types[0]);
    }

    return { received: true };
  }

  async getPaymentForRide(rideId: string, userId: string) {
    const payment = await prisma.payment.findUnique({
      where: { rideId },
      include: { ride: { select: { riderId: true, driver: { select: { userId: true } } } } },
    });
    if (!payment) throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
    if (payment.ride.riderId !== userId && payment.ride.driver?.userId !== userId) {
      throw new AppError('Unauthorized payment access', 403, 'PAYMENT_FORBIDDEN');
    }
    return payment;
  }

  async getDriverEarnings(driverProfileId: string, period: 'day' | 'week' | 'month') {
    const now = new Date();
    const startDate = new Date(now);
    if (period === 'day') startDate.setDate(now.getDate() - 1);
    else if (period === 'week') startDate.setDate(now.getDate() - 7);
    else startDate.setMonth(now.getMonth() - 1);

    const rides = await prisma.ride.findMany({
      where: {
        driverId: driverProfileId,
        status: 'COMPLETED',
        completedAt: { gte: startDate },
        payment: { status: PaymentStatus.COMPLETED },
      },
      select: { completedAt: true, totalFare: true, actualFare: true },
    });

    const totalEarnings = rides.reduce((sum, ride) => sum + (ride.actualFare ?? ride.totalFare) * 0.8, 0);
    const earningsByDay: Record<string, number> = {};
    for (const ride of rides) {
      if (!ride.completedAt) continue;
      const day = ride.completedAt.toISOString().split('T')[0] ?? ride.completedAt.toISOString();
      earningsByDay[day] = (earningsByDay[day] ?? 0) + (ride.actualFare ?? ride.totalFare) * 0.8;
    }

    return {
      totalEarnings: Number(totalEarnings.toFixed(2)),
      totalRides: rides.length,
      earningsByDay,
    };
  }

  private async markPaymentIntent(stripePaymentIntentId: string, status: PaymentStatus, paymentMethod?: string) {
    await prisma.$transaction(async (tx) => {
      const current = await tx.payment.findUnique({
        where: { stripePaymentIntentId },
        include: { ride: true },
      });
      if (!current) return;

      const wasCompleted = current.status === PaymentStatus.COMPLETED;
      const data: Prisma.PaymentUpdateInput = { status };
      if (paymentMethod !== undefined) data.paymentMethod = paymentMethod;

      await tx.payment.update({
        where: { id: current.id },
        data,
      });

      if (status === PaymentStatus.COMPLETED && !wasCompleted && current.ride.driverId) {
        await tx.driverProfile.update({
          where: { id: current.ride.driverId },
          data: { totalEarnings: { increment: (current.ride.actualFare ?? current.ride.totalFare) * 0.8 } },
        });
      }
    });
  }
}
