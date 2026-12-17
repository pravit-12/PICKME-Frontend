import { useState } from 'react'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { request, errorText } from './services/api'
import { RecordData, money } from './data'
import { stripeTestEnabled } from './services/features'
const pk = String(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '')
const enabled = stripeTestEnabled()
const stripePromise = enabled ? loadStripe(pk) : null
export function TestPayment({
  summary,
  addressId,
  onFinish,
}: {
  summary: RecordData
  addressId: number
  onFinish: (order: RecordData) => void
}) {
  const [secret, setSecret] = useState(''),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState('')
  async function prepare() {
    setBusy(true)
    setErr('')
    try {
      const r = await request('POST', '/user/create-payment-intent')
      if (!r.clientSecret) throw new Error('API ไม่ส่ง clientSecret')
      const stripe = await stripePromise
      if (!stripe) throw new Error('Stripe โหลดไม่สำเร็จ')
      const check = await stripe.retrievePaymentIntent(r.clientSecret)
      if (
        check.error ||
        !check.paymentIntent ||
        check.paymentIntent.amount !== Math.round(Number(summary.total) * 100) ||
        check.paymentIntent.currency !== 'thb'
      )
        throw new Error('ยอด Stripe ไม่ตรงกับยอด Checkout จึงไม่อนุญาตให้ชำระเงิน')
      setSecret(r.clientSecret)
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  if (!enabled)
    return (
      <div className="notice">
        Stripe ยังไม่เปิดใช้งาน: ทีมต้องแก้ API และกำหนดคีย์ทดสอบก่อน ไม่มีการตัดเงินจริง
      </div>
    )
  return (
    <>
      {err && <div className="notice error">{err}</div>}
      {!secret ? (
        <button className="primary full" disabled={busy} onClick={prepare}>
          {busy ? 'กำลังเตรียม…' : 'เตรียม Stripe ทดสอบ ' + money(summary.total)}
        </button>
      ) : (
        <Elements
          stripe={stripePromise!}
          options={{
            clientSecret: secret,
            appearance: { theme: 'stripe', variables: { colorPrimary: '#ee4b89' } },
          }}
        >
          <StripeForm summary={summary} addressId={addressId} onFinish={onFinish} />
        </Elements>
      )}
    </>
  )
}
function StripeForm({
  summary,
  addressId,
  onFinish,
}: {
  summary: RecordData
  addressId: number
  onFinish: (order: RecordData) => void
}) {
  const stripe = useStripe(),
    elements = useElements()
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [paid, setPaid] = useState<string | null>(null)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements || busy) return
    setBusy(true)
    setError('')
    let id = paid
    try {
      if (!id) {
        const result = await stripe.confirmPayment({
          elements,
          redirect: 'if_required',
          confirmParams: { return_url: window.location.origin + '/checkout' },
        })
        if (result.error) throw new Error(result.error.message)
        if (result.paymentIntent?.status !== 'succeeded') throw new Error('การชำระเงินยังไม่สำเร็จ')
        id = result.paymentIntent.id
        setPaid(id)
      }
      const order = await request('POST', '/user/order', {
        paymentIntent: { id },
        address_id: addressId,
        order_type: 'DELIVERY',
        delivery_fee: Number(summary.delivery_fee),
        service_fee: Number(summary.service_fee),
        discount: Number(summary.discount),
        estimated_time: 30,
      })
      if (!order.order?.id) throw new Error('API ไม่ส่งเลขออเดอร์')
      onFinish(order.order)
    } catch (err) {
      setError(
        (id ? 'Stripe ชำระแล้ว แต่บันทึกออเดอร์ไม่สำเร็จ กรุณากดบันทึกซ้ำโดยไม่ชำระใหม่: ' : '') +
          errorText(err),
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      {!paid && <PaymentElement options={{ layout: 'tabs', paymentMethodOrder: ['card'] }} />}
      {error && <div className="notice error">{error}</div>}
      <button className="primary" disabled={busy || !stripe || !elements}>
        {paid ? 'บันทึกออเดอร์อีกครั้ง' : busy ? 'กำลังดำเนินการ…' : 'ชำระเงินทดสอบ'}
      </button>
    </form>
  )
}
