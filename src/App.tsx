import { useMemo, useState } from 'react'
import './App.css'

type FuelMode = 'petrol' | 'diesel' | 'custom'
type RoundMode = '1' | '5' | '10' | 'none'

function App() {
  const [distance, setDistance] = useState('120')
  const [mileage, setMileage] = useState('40')
  const [people, setPeople] = useState('3')
  const [fuelMode, setFuelMode] = useState<FuelMode>('petrol')
  const [customPrice, setCustomPrice] = useState('')
  const [includeOwner, setIncludeOwner] = useState(true)
  const [roundMode, setRoundMode] = useState<RoundMode>('1')

  const fuelPrice = useMemo(() => {
    if (fuelMode === 'petrol') return 103
    if (fuelMode === 'diesel') return 90
    return Number(customPrice) || 0
  }, [fuelMode, customPrice])

  const calculated = useMemo(() => {
    const km = Number(distance) || 0
    const kmPerLiter = Number(mileage) || 0
    const riders = Math.max(Number(people) || 0, 1)

    if (!km || !kmPerLiter || !fuelPrice) {
      return { total: 0, each: 0 }
    }

    const total = (km / kmPerLiter) * fuelPrice
    const payingPeople = includeOwner ? riders : Math.max(riders - 1, 1)
    let each = total / payingPeople

    if (roundMode !== 'none') {
      const step = Number(roundMode)
      each = Math.round(each / step) * step
    }

    return { total, each }
  }, [distance, mileage, people, fuelPrice, includeOwner, roundMode])

  const shareMessage = `Trip split summary\nDistance: ${distance} km\nMileage: ${mileage} km/l\nFuel: Rs. ${fuelPrice}/L\nTotal fuel cost: Rs. ${calculated.total.toFixed(2)}\nEach pays: Rs. ${calculated.each.toFixed(2)}`

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage)
      window.alert('Summary copied to clipboard.')
    } catch {
      window.alert('Unable to copy. Please copy manually from the summary.')
    }
  }

  const onWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="page-shell">
      <header className="top-brand">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="brand-name">SPLITTER</span>
      </header>

      <main className="layout-grid">
        <aside className="how-panel">
          <h1>
            TRIP FUEL
            <br />
            SPLIT CALCULATOR
          </h1>
          <p className="tagline">SPLIT FUEL FAIRLY</p>
          <div className="rule" />

          <p className="how-title">HOW IT WORKS</p>
          <ol className="steps">
            <li>
              <span className="step-id">01</span>
              <div>
                <h2>ENTER TRIP DETAILS</h2>
                <p>DISTANCE, MILEAGE, PRICE &amp; PEOPLE</p>
              </div>
            </li>
            <li>
              <span className="step-id">02</span>
              <div>
                <h2>SET RULES</h2>
                <p>INCLUDE VEHICLE OWNER OR SPLIT EQUALLY</p>
              </div>
            </li>
            <li>
              <span className="step-id">03</span>
              <div>
                <h2>SHARE COST</h2>
                <p>COPY THE SUMMARY TO YOUR GROUP CHAT</p>
              </div>
            </li>
          </ol>
        </aside>

        <section className="calc-card" aria-label="Trip fuel split form">
          <p className="section-title">TRIP DETAILS</p>
          <div className="input-grid">
            <label>
              DISTANCE (KM)
              <input value={distance} onChange={(e) => setDistance(e.target.value)} inputMode="decimal" />
            </label>
            <label>
              MILEAGE (KM/L)
              <input value={mileage} onChange={(e) => setMileage(e.target.value)} inputMode="decimal" />
            </label>
          </div>

          <div className="input-grid second-row">
            <div>
              <p className="field-label">FUEL PRICE</p>
              <div className="fuel-toggle" role="tablist" aria-label="Fuel type">
                <button type="button" className={fuelMode === 'petrol' ? 'active' : ''} onClick={() => setFuelMode('petrol')}>
                  PETROL
                  <small>Rs.103</small>
                </button>
                <button type="button" className={fuelMode === 'diesel' ? 'active' : ''} onClick={() => setFuelMode('diesel')}>
                  DIESEL
                  <small>Rs.90</small>
                </button>
                <button type="button" className={fuelMode === 'custom' ? 'active' : ''} onClick={() => setFuelMode('custom')}>
                  CUSTOM
                </button>
              </div>
              {fuelMode === 'custom' && (
                <input
                  className="custom-price"
                  placeholder="Enter custom fuel price"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  inputMode="decimal"
                />
              )}
              <p className="subtle-link">Use my location</p>
            </div>

            <label>
              PEOPLE IN VEHICLE
              <input value={people} onChange={(e) => setPeople(e.target.value)} inputMode="numeric" />
            </label>
          </div>

          <p className="section-title">CONFIGURATION</p>
          <div className="config-row">
            <label className="checkbox-wrap">
              <input type="checkbox" checked={includeOwner} onChange={(e) => setIncludeOwner(e.target.checked)} />
              <span>INCLUDE OWNER</span>
            </label>

            <select value={roundMode} onChange={(e) => setRoundMode(e.target.value as RoundMode)}>
              <option value="1">Round to Rs 1</option>
              <option value="5">Round to Rs 5</option>
              <option value="10">Round to Rs 10</option>
              <option value="none">No rounding</option>
            </select>
          </div>

          <button className="cta" type="button">CALCULATE SPLIT</button>

          <div className="results" aria-live="polite">
            <p>Total Fuel Cost</p>
            <strong>Rs. {calculated.total.toFixed(2)}</strong>
            <p>Each Person Pays</p>
            <strong>Rs. {calculated.each.toFixed(2)}</strong>
          </div>

          <div className="share-row">
            <button type="button" onClick={onCopy}>Copy Summary</button>
            <button type="button" onClick={onWhatsApp}>Share WhatsApp</button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
