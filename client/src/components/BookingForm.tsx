import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import { api } from '../api/client'
import type { BookingResult, Customer, QuoteEstimate } from '../api/types'

interface Props {
  estimate: QuoteEstimate
  onBooked: (result: BookingResult) => void
  onCancel: () => void
}

const EMPTY_CUSTOMER: Customer = {
  name: '',
  email: '',
  phone: '',
  addressLine: '',
  suburb: '',
  postcode: '',
}

export function BookingForm({ estimate, onBooked, onCancel }: Props) {
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER)
  const [preferredDateTime, setPreferredDateTime] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof Customer>(key: K, value: Customer[K]) =>
    setCustomer((prev) => ({ ...prev, [key]: value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      // NOTE: In production, collect a Stripe payment method here (Stripe
      // Elements / Payment Element) and pass its id as `paymentToken`.
      // The server charges the $200 fee before booking the job.
      const result = await api.book({
        customer,
        quoteInput: estimate.input,
        preferredDateTime: new Date(preferredDateTime).toISOString(),
        notes: notes || undefined,
      })
      onBooked(result)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title as="h2" className="h4 mb-1">
          Book your on-site measure
        </Card.Title>
        <p className="text-muted">
          A refundable $200 fee secures your booking and is credited toward your job.
        </p>

        <Form onSubmit={submit}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Full name</Form.Label>
              <Form.Control required value={customer.name} onChange={(e) => set('name', e.target.value)} />
            </Col>
            <Col md={6}>
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                required
                value={customer.email}
                onChange={(e) => set('email', e.target.value)}
              />
            </Col>
            <Col md={6}>
              <Form.Label>Phone</Form.Label>
              <Form.Control required value={customer.phone} onChange={(e) => set('phone', e.target.value)} />
            </Col>
            <Col md={6}>
              <Form.Label>Preferred date & time</Form.Label>
              <Form.Control
                type="datetime-local"
                required
                value={preferredDateTime}
                onChange={(e) => setPreferredDateTime(e.target.value)}
              />
            </Col>
            <Col xs={12}>
              <Form.Label>Street address</Form.Label>
              <Form.Control
                required
                value={customer.addressLine}
                onChange={(e) => set('addressLine', e.target.value)}
              />
            </Col>
            <Col md={8}>
              <Form.Label>Suburb</Form.Label>
              <Form.Control required value={customer.suburb} onChange={(e) => set('suburb', e.target.value)} />
            </Col>
            <Col md={4}>
              <Form.Label>Postcode</Form.Label>
              <Form.Control
                required
                value={customer.postcode}
                onChange={(e) => set('postcode', e.target.value)}
              />
            </Col>
            <Col xs={12}>
              <Form.Label>Notes (optional)</Form.Label>
              <Form.Control as="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Col>
          </Row>

          {error && (
            <Alert variant="danger" className="mt-3 mb-0">
              {error}
            </Alert>
          )}

          <div className="d-flex flex-column flex-sm-row gap-2 mt-4">
            <Button type="submit" variant="success" size="lg" className="flex-grow-1" disabled={loading}>
              {loading ? <Spinner size="sm" animation="border" /> : 'Pay $200 & book'}
            </Button>
            <Button type="button" variant="outline-secondary" size="lg" onClick={onCancel} disabled={loading}>
              Back
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  )
}
