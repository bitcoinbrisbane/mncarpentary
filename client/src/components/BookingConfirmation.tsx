import { Alert, Button, Card, ListGroup } from 'react-bootstrap'
import { formatAud } from '../api/client'
import type { BookingResult } from '../api/types'

interface Props {
  result: BookingResult
  onReset: () => void
}

export function BookingConfirmation({ result, onReset }: Props) {
  const anyStub = result.payment.stub || result.xeroQuote.stub || result.calendarEvent.stub

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title as="h2" className="h4 text-success">
          You're booked! 🎉
        </Card.Title>
        <p>
          Booking reference <strong>{result.bookingId}</strong>. We've emailed your calendar invite and
          your quote is being prepared.
        </p>

        <ListGroup variant="flush" className="mb-3">
          <ListGroup.Item className="d-flex justify-content-between">
            <span>Quote fee paid</span>
            <span>
              {formatAud(result.payment.amountCents)} · {result.payment.status}
            </span>
          </ListGroup.Item>
          <ListGroup.Item className="d-flex justify-content-between">
            <span>Xero quote</span>
            <span>{result.xeroQuote.number}</span>
          </ListGroup.Item>
          <ListGroup.Item className="d-flex justify-content-between">
            <span>Calendar invite</span>
            <a href={result.calendarEvent.webLink} target="_blank" rel="noreferrer">
              View event
            </a>
          </ListGroup.Item>
        </ListGroup>

        {anyStub && (
          <Alert variant="warning" className="small">
            One or more integrations are running in <strong>stub mode</strong> (no live credentials
            configured). IDs above are mocked. Add Stripe / Xero / O365 keys to <code>server/.env</code> to
            go live.
          </Alert>
        )}

        <Button variant="outline-secondary" onClick={onReset}>
          Get another quote
        </Button>
      </Card.Body>
    </Card>
  )
}
