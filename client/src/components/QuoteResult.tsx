import { Alert, Button, Card, Table } from 'react-bootstrap'
import { formatAud } from '../api/client'
import type { QuoteEstimate } from '../api/types'

interface Props {
  estimate: QuoteEstimate
  onBook: () => void
  onReset: () => void
}

export function QuoteResult({ estimate, onBook, onReset }: Props) {
  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title as="h2" className="h4 mb-3">
          Your indicative estimate
        </Card.Title>

        <Table responsive className="align-middle">
          <thead>
            <tr>
              <th>Item</th>
              <th className="text-end">Qty</th>
              <th className="text-end">Unit</th>
              <th className="text-end">Amount</th>
            </tr>
          </thead>
          <tbody>
            {estimate.lines.map((line, i) => (
              <tr key={i}>
                <td>{line.description}</td>
                <td className="text-end">
                  {line.quantity} {line.unit}
                </td>
                <td className="text-end">{formatAud(line.unitPriceCents)}</td>
                <td className="text-end">{formatAud(line.totalCents)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="text-end">
                Subtotal
              </td>
              <td className="text-end">{formatAud(estimate.subtotalCents)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="text-end">
                GST (10%)
              </td>
              <td className="text-end">{formatAud(estimate.gstCents)}</td>
            </tr>
            <tr className="fw-bold fs-5">
              <td colSpan={3} className="text-end">
                Total
              </td>
              <td className="text-end">{formatAud(estimate.totalCents)}</td>
            </tr>
          </tfoot>
        </Table>

        <Alert variant="light" className="border small mb-4">
          {estimate.disclaimer}
        </Alert>

        <div className="d-flex flex-column flex-sm-row gap-2">
          <Button variant="success" size="lg" className="flex-grow-1" onClick={onBook}>
            Book a real quote — $200 fee
          </Button>
          <Button variant="outline-secondary" size="lg" onClick={onReset}>
            Start over
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}
