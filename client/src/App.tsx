import { useState } from 'react'
import { Col, Container, Navbar, Row } from 'react-bootstrap'
import { BookingConfirmation } from './components/BookingConfirmation'
import { BookingForm } from './components/BookingForm'
import { QuoteCalculator } from './components/QuoteCalculator'
import { QuoteResult } from './components/QuoteResult'
import type { BookingResult, QuoteEstimate } from './api/types'

type Stage = 'quote' | 'result' | 'booking' | 'confirmed'

function App() {
  const [stage, setStage] = useState<Stage>('quote')
  const [estimate, setEstimate] = useState<QuoteEstimate | null>(null)
  const [booking, setBooking] = useState<BookingResult | null>(null)

  function reset() {
    setEstimate(null)
    setBooking(null)
    setStage('quote')
  }

  return (
    <>
      <Navbar bg="dark" variant="dark" className="shadow-sm">
        <Container>
          <Navbar.Brand href="/">
            <span className="fw-bold">MN Carpentry</span> · Fencing
          </Navbar.Brand>
        </Container>
      </Navbar>

      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={8} xl={7}>
            {stage === 'quote' && (
              <QuoteCalculator
                onEstimate={(e) => {
                  setEstimate(e)
                  setStage('result')
                }}
              />
            )}

            {stage === 'result' && estimate && (
              <QuoteResult
                estimate={estimate}
                onBook={() => setStage('booking')}
                onReset={reset}
              />
            )}

            {stage === 'booking' && estimate && (
              <BookingForm
                estimate={estimate}
                onBooked={(result) => {
                  setBooking(result)
                  setStage('confirmed')
                }}
                onCancel={() => setStage('result')}
              />
            )}

            {stage === 'confirmed' && booking && (
              <BookingConfirmation result={booking} onReset={reset} />
            )}
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default App
