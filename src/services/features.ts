/**
 * Keep unfinished/sensitive upstream integrations off until their contracts
 * and authorization have been verified by the Backend team. These flags only
 * control UI availability; they do not enforce server-side authorization.
 */
export function verifiedPrivateLists() {
  return import.meta.env.VITE_ENABLE_VERIFIED_PRIVATE_LISTS === 'true'
}
export function stripeTestEnabled() {
  return (
    import.meta.env.VITE_ENABLE_TEST_PAYMENTS === 'true' &&
    String(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '').startsWith('pk_test_') &&
    verifiedPrivateLists()
  )
}
