/**
 * Pretend checkouts are for development only. On a deployed build a missing
 * Paystack key must mean "no payments", never "free Pro for whoever asks".
 */
export const demoPaymentsAllowed = () => process.env.NODE_ENV !== 'production'
