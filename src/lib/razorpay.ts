import type { CheckoutSession } from './api';

/** Minimal typing and loader for Razorpay Checkout (https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/). */

export interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void; confirm_close?: boolean };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', callback: (response: { error: { description?: string; reason?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let loading: Promise<void> | null = null;

export function loadRazorpay(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Razorpay needs a browser'));
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('Could not load Razorpay Checkout. Check your connection and try again.'));
    };
    document.body.appendChild(script);
  });
  return loading;
}

export function openRazorpay(options: RazorpayOptions, onFailed: (message: string) => void) {
  if (!window.Razorpay) throw new Error('Razorpay Checkout is not loaded');
  const instance = new window.Razorpay(options);
  instance.on('payment.failed', (response) => onFailed(response.error.description ?? 'The payment failed. You have not been charged.'));
  instance.open();
}

export type PaymentOutcome =
  | { status: 'paid' }
  | { status: 'dismissed'; message?: string }
  | { status: 'error'; message: string; reference?: string };

/**
 * Opens Razorpay Checkout for a session from the API and confirms the result
 * with it. Resolves once the payment is confirmed or the window is closed.
 */
export async function payWithRazorpay(
  session: CheckoutSession,
  description: string,
  confirm: (response: RazorpaySuccess) => Promise<unknown>,
): Promise<PaymentOutcome> {
  await loadRazorpay();
  return new Promise<PaymentOutcome>((resolve) => {
    let lastFailure: string | undefined;
    let settled = false;
    openRazorpay(
      {
        key: session.gateway.keyId,
        amount: session.gateway.amountPaise,
        currency: session.gateway.currency,
        order_id: session.gateway.orderId,
        name: 'Influnza',
        description,
        prefill: session.prefill,
        theme: { color: '#6d28d9' },
        handler: (response) => {
          settled = true;
          confirm(response).then(
            () => resolve({ status: 'paid' }),
            (error: Error) => resolve({ status: 'error', message: error.message, reference: response.razorpay_payment_id }),
          );
        },
        modal: {
          ondismiss: () => {
            if (!settled) resolve({ status: 'dismissed', message: lastFailure });
          },
        },
      },
      // Checkout stays open after a failed attempt so the customer can retry
      (message) => {
        lastFailure = message;
      },
    );
  });
}
