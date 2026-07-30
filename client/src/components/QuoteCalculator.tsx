import { useState } from 'react'
import { Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import { api } from '../api/client'
import type { FenceHeight, FenceType, QuoteEstimate, QuoteInput } from '../api/types'

const FENCE_TYPES: { value: FenceType; label: string }[] = [
  { value: 'colorbond', label: 'Colorbond' },
  { value: 'timber', label: 'Timber' },
  { value: 'aluminium', label: 'Aluminium' },
  { value: 'chainlink', label: 'Chain-link' },
]

const HEIGHTS: FenceHeight[] = [1.2, 1.5, 1.8, 2.1]

interface Props {
  onEstimate: (estimate: QuoteEstimate) => void
}

export function QuoteCalculator({ onEstimate }: Props) {
  const [input, setInput] = useState<QuoteInput>({
    lengthMeters: 20,
    fenceType: 'colorbond',
    heightMeters: 1.8,
    gates: 1,
    removeExisting: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      onEstimate(await api.estimate(input))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title as="h2" className="h4 mb-3">
          Instant fence quote
        </Card.Title>
        <Form onSubmit={submit}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Fence length (metres)</Form.Label>
              <Form.Range
                min={1}
                max={200}
                value={input.lengthMeters}
                onChange={(e) => set('lengthMeters', Number(e.target.value))}
              />
              <Form.Control
                type="number"
                min={1}
                max={1000}
                value={input.lengthMeters}
                onChange={(e) => set('lengthMeters', Number(e.target.value))}
              />
            </Col>

            <Col md={6}>
              <Form.Label>Fence type</Form.Label>
              <Form.Select
                value={input.fenceType}
                onChange={(e) => set('fenceType', e.target.value as FenceType)}
              >
                {FENCE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Form.Select>
            </Col>

            <Col md={6}>
              <Form.Label>Height</Form.Label>
              <Form.Select
                value={input.heightMeters}
                onChange={(e) => set('heightMeters', Number(e.target.value) as FenceHeight)}
              >
                {HEIGHTS.map((h) => (
                  <option key={h} value={h}>
                    {h.toFixed(1)} m
                  </option>
                ))}
              </Form.Select>
            </Col>

            <Col md={6}>
              <Form.Label>Number of gates</Form.Label>
              <Form.Control
                type="number"
                min={0}
                max={20}
                value={input.gates}
                onChange={(e) => set('gates', Number(e.target.value))}
              />
            </Col>

            <Col xs={12}>
              <Form.Check
                type="switch"
                id="removeExisting"
                label="Remove & dispose of existing fence"
                checked={input.removeExisting}
                onChange={(e) => set('removeExisting', e.target.checked)}
              />
            </Col>
          </Row>

          {error && <p className="text-danger mt-3 mb-0">{error}</p>}

          <div className="d-grid mt-4">
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? <Spinner size="sm" animation="border" /> : 'Get my estimate'}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  )
}
