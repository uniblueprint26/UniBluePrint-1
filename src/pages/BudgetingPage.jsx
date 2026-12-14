import { useState, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLaunch } from '../config/useLaunch'
import { LAUNCH_DATE_TEXT } from '../config/launch'
import { PiggyBank, TrendingDown, TrendingUp, AlertCircle, CheckCircle, Info } from 'lucide-react'

// ─── Styles ────────────────────────────────────────────────────────────────────

const PAGE_STYLES = `
  .budget-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
  @media (max-width: 767px) {
    .budget-grid { grid-template-columns: 1fr; }
  }

  .susi-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 32px;
  }
  @media (max-width: 767px) {
    .susi-grid { grid-template-columns: 1fr; }
  }

  .budget-input {
    width: 100%;
    height: 44px;
    padding: 0 14px;
    border: 1.5px solid rgba(30,58,95,0.18);
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: #1E3A5F;
    background: #FFFFFF;
    outline: none;
    transition: border-color 150ms;
    box-sizing: border-box;
  }
  .budget-input:focus { border-color: #1E3A5F; }

  .budget-bar-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 400ms cubic-bezier(.4,0,.2,1);
  }

  .susi-option {
    border: 1.5px solid rgba(30,58,95,0.15);
    border-radius: 10px;
    padding: 16px;
    cursor: pointer;
    transition: border-color 150ms, background 150ms;
    background: #FFFFFF;
  }
  .susi-option.active {
    border-color: #1E3A5F;
    background: rgba(30,58,95,0.04);
  }
`

// ─── SUSI 2026/27 full-time undergraduate rates — source: susi.ie ───────────
// Thresholds shown are for households with fewer than 4 dependant children.
// Each band adds perDep per additional dependant above the base count.
// Kept in sync with app/src/screens/BudgetingScreen.jsx — update both together.

const SUSI_BANDS = [
  { band: 'Special', threshold: 28600, nonadj: 7936, adj: 3230, perDep: 4950, colour: '#145A3E' },
  { band: 'Band 1',  threshold: 47010, nonadj: 4722, adj: 1774, perDep: 4950, colour: '#2F7A52' },
  { band: 'Band 2',  threshold: 48270, nonadj: 3532, adj: 1343, perDep: 4785, colour: '#2D4B8E' },
  { band: 'Band 3',  threshold: 51040, nonadj: 2702, adj:  975, perDep: 4785, colour: '#7C3500' },
  { band: 'Band 4',  threshold: 58470, nonadj: 1866, adj:  612, perDep: 4785, colour: '#9C6B14' },
]
const SUSI_FEE_THRESHOLD = 120000  // Fee contribution only (no maintenance) up to €120,000
const SUSI_FEE_PER_DEP   =   4785  // Additional dependant allowance for fee-only bands

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ children, light }) {
  return (
    <p style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: '11px', fontWeight: '700', letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: light ? 'rgba(245,240,232,0.5)' : '#5B6270',
    }}>
      {children}
    </p>
  )
}

function InputRow({ label, name, value, onChange, prefix = '€', placeholder = '0' }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <label style={{
        display: 'block',
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '13px', color: '#1E3A5F', fontWeight: '500',
        marginBottom: '6px',
      }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <span style={{
          position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
          fontFamily: "'DM Sans', sans-serif", fontSize: '15px', color: '#5B6270',
          pointerEvents: 'none',
        }}>
          {prefix}
        </span>
        <input
          type="number"
          min="0"
          step="50"
          className="budget-input"
          style={{ paddingLeft: '28px' }}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(name, Math.max(0, Number(e.target.value)))}
        />
      </div>
    </div>
  )
}

function SpendBar({ label, value, total, colour }) {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#5B6270' }}>
          {label}
        </span>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '12px', color: '#1E3A5F', fontWeight: '600' }}>
          €{value.toLocaleString()}
        </span>
      </div>
      <div style={{ height: '8px', background: 'rgba(30,58,95,0.07)', borderRadius: '4px', overflow: 'hidden' }}>
        <div
          className="budget-bar-fill"
          style={{ width: `${pct}%`, background: colour }}
        />
      </div>
    </div>
  )
}

// ─── Interactive Budget Calculator ─────────────────────────────────────────────

const INCOME_DEFAULTS = { susi: 0, work: 0, family: 0, other_income: 0 }
const EXPENSE_DEFAULTS = { rent: 0, food: 0, transport: 0, phone: 0, socialising: 0, other_expense: 0 }

function BudgetCalculator() {
  const [income, setIncome] = useState(INCOME_DEFAULTS)
  const [expenses, setExpenses] = useState(EXPENSE_DEFAULTS)

  const totalIncome = useMemo(() => Object.values(income).reduce((a, b) => a + b, 0), [income])
  const totalExpenses = useMemo(() => Object.values(expenses).reduce((a, b) => a + b, 0), [expenses])
  const remaining = totalIncome - totalExpenses
  const isPositive = remaining >= 0
  const savingsRate = totalIncome > 0 ? Math.round((remaining / totalIncome) * 100) : 0

  const updateIncome = (name, val) => setIncome(prev => ({ ...prev, [name]: val }))
  const updateExpense = (name, val) => setExpenses(prev => ({ ...prev, [name]: val }))

  const EXPENSE_COLOURS = {
    rent: '#1E3A5F', food: '#145A3E', transport: '#2D4B8E',
    phone: '#7C3500', socialising: '#4C1D95', other_expense: '#5B6270',
  }
  const EXPENSE_LABELS = {
    rent: 'Rent', food: 'Food', transport: 'Transport',
    phone: 'Phone', socialising: 'Going out', other_expense: 'Other',
  }

  return (
    <div>
      <div className="budget-grid">

        {/* Income column */}
        <div style={{
          background: '#FFFFFF', borderRadius: '16px',
          padding: '28px', boxShadow: '0 2px 12px rgba(30,58,95,0.07)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <TrendingUp size={18} color="#145A3E" />
            </div>
            <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '18px', color: '#1E3A5F' }}>
              Monthly Income
            </p>
          </div>

          <InputRow label="SUSI Grant (monthly)"    name="susi"         value={income.susi}         onChange={updateIncome} />
          <InputRow label="Part-time work"          name="work"         value={income.work}         onChange={updateIncome} />
          <InputRow label="Family support"          name="family"       value={income.family}       onChange={updateIncome} />
          <InputRow label="Other income"            name="other_income" value={income.other_income} onChange={updateIncome} />

          <div style={{
            borderTop: '1px solid rgba(30,58,95,0.08)', marginTop: '16px', paddingTop: '16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#5B6270' }}>Total income</span>
            <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: '20px', color: '#145A3E' }}>
              €{totalIncome.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Expenses column */}
        <div style={{
          background: '#FFFFFF', borderRadius: '16px',
          padding: '28px', boxShadow: '0 2px 12px rgba(30,58,95,0.07)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: '#FFF7ED', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <TrendingDown size={18} color="#7C3500" />
            </div>
            <p style={{ fontFamily: "'DM Serif Display', serif", fontSize: '18px', color: '#1E3A5F' }}>
              Monthly Expenses
            </p>
          </div>

          <InputRow label="Rent / accommodation" name="rent"          value={expenses.rent}          onChange={updateExpense} />
          <InputRow label="Food & groceries"     name="food"          value={expenses.food}          onChange={updateExpense} />
          <InputRow label="Transport"            name="transport"     value={expenses.transport}     onChange={updateExpense} />
          <InputRow label="Phone"                name="phone"         value={expenses.phone}         onChange={updateExpense} />
          <InputRow label="Going out / social"   name="socialising"   value={expenses.socialising}   onChange={updateExpense} />
          <InputRow label="Other expenses"       name="other_expense" value={expenses.other_expense} onChange={updateExpense} />

          <div style={{
            borderTop: '1px solid rgba(30,58,95,0.08)', marginTop: '16px', paddingTop: '16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '13px', color: '#5B6270' }}>Total expenses</span>
            <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: '20px', color: '#7C3500' }}>
              €{totalExpenses.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Result card */}
      {(totalIncome > 0 || totalExpenses > 0) && (
        <div style={{
          marginTop: '24px',
          background: isPositive ? '#F0FDF4' : '#FEF2F2',
          border: `1.5px solid ${isPositive ? 'rgba(20,90,62,0.2)' : 'rgba(220,38,38,0.2)'}`,
          borderRadius: '16px', padding: '28px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {isPositive
              ? <CheckCircle size={22} color="#145A3E" style={{ flexShrink: 0 }} />
              : <AlertCircle size={22} color="#DC2626" style={{ flexShrink: 0 }} />
            }
            <div style={{ flex: 1 }}>
              <p style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '22px',
                color: isPositive ? '#145A3E' : '#DC2626',
              }}>
                {isPositive
                  ? `€${remaining.toLocaleString()} / month remaining`
                  : `€${Math.abs(remaining).toLocaleString()} / month overspend`
                }
              </p>
              {totalIncome > 0 && (
                <p style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: '13px',
                  color: isPositive ? '#145A3E' : '#DC2626',
                  opacity: 0.75, marginTop: '4px',
                }}>
                  {isPositive
                    ? `Saving ${savingsRate}% of your income`
                    : `Spending ${Math.abs(savingsRate)}% more than you earn`
                  }
                </p>
              )}
            </div>
          </div>

          {/* Spend breakdown */}
          {totalExpenses > 0 && (
            <div style={{ marginTop: '24px' }}>
              <p style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '12px', color: '#5B6270', fontWeight: '600',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px',
              }}>
                Where your money goes
              </p>
              {Object.entries(expenses)
                .filter(([, v]) => v > 0)
                .map(([k, v]) => (
                  <SpendBar
                    key={k}
                    label={EXPENSE_LABELS[k]}
                    value={v}
                    total={totalExpenses}
                    colour={EXPENSE_COLOURS[k]}
                  />
                ))
              }
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── SUSI Eligibility Checker ──────────────────────────────────────────────────

function SusiChecker() {
  const [income, setIncome] = useState('')
  const [dependants, setDependants] = useState('1')
  const [adjacent, setAdjacent] = useState(false)

  const result = useMemo(() => {
    const inc = Number(income)
    if (!income || !inc) return null
    const deps = Math.max(1, parseInt(dependants, 10) || 1)

    // Walk through each band — threshold scales up per additional dependant
    let matched = null
    for (let i = 0; i < SUSI_BANDS.length; i++) {
      const b = SUSI_BANDS[i]
      const threshold = b.threshold + (deps - 1) * b.perDep
      if (inc <= threshold) { matched = b; break }
    }

    if (matched) {
      const maintenance = adjacent ? matched.adj : matched.nonadj
      return {
        band: matched.band,
        colour: matched.colour,
        maintenance,
        feeOnly: false,
        over: false,
        note: `Based on your household income, you may qualify for the ${matched.band} maintenance grant.`,
      }
    }
    if (inc <= SUSI_FEE_THRESHOLD + (deps - 1) * SUSI_FEE_PER_DEP) {
      return {
        band: 'Fee Only',
        colour: '#5B6270',
        maintenance: 0,
        feeOnly: true,
        over: false,
        note: 'Your income may be above the maintenance grant threshold but you could still qualify for a fee contribution grant toward your Student Contribution Charge. Check susi.ie for the exact fee bands.',
      }
    }
    return {
      band: 'over',
      colour: '#5B6270',
      maintenance: 0,
      feeOnly: false,
      over: true,
      note: 'Based on your income, your household may be above all SUSI thresholds for this year. Thresholds change annually, so it is always worth checking susi.ie directly.',
    }
  }, [income, dependants, adjacent])

  const depOpts = ['1', '2', '3', '4', '5', '6+']

  return (
    <div>
      {/* Disclaimer */}
      <div style={{
        background: 'rgba(30,58,95,0.06)', borderRadius: '10px', padding: '14px 16px',
        display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '28px',
      }}>
        <Info size={16} color="#1E3A5F" style={{ flexShrink: 0, marginTop: '2px' }} />
        <p style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '13px', color: '#5B6270', lineHeight: 1.5,
        }}>
          Estimator only, not an official assessment. Rates are the published 2026/27 figures from{' '}
          <a
            href="https://susi.ie"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#1E3A5F', fontWeight: '600', textDecoration: 'underline' }}
          >
            susi.ie
          </a>
          . Your actual award depends on full means testing.
        </p>
      </div>

      {/* Dependants */}
      <p style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '14px', color: '#1E3A5F', fontWeight: '600', marginBottom: '10px',
      }}>
        Number of dependants in household
      </p>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {depOpts.map(opt => (
          <button
            key={opt}
            onClick={() => setDependants(opt)}
            className={`susi-option${dependants === opt ? ' active' : ''}`}
            style={{ minWidth: '56px', textAlign: 'center', cursor: 'pointer', font: 'inherit', padding: '10px 14px' }}
          >
            <p style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px', color: '#1E3A5F', fontWeight: '600',
            }}>{opt}</p>
          </button>
        ))}
      </div>

      {/* Distance from college */}
      <p style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: '14px', color: '#1E3A5F', fontWeight: '600', marginBottom: '10px',
      }}>
        Distance from college
      </p>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { key: false, label: 'Non-Adjacent', sub: '30km or more from college' },
          { key: true,  label: 'Adjacent',     sub: 'Under 30km from college' },
        ].map(opt => (
          <button
            key={String(opt.key)}
            onClick={() => setAdjacent(opt.key)}
            className={`susi-option${adjacent === opt.key ? ' active' : ''}`}
            style={{ flex: 1, minWidth: '180px', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
          >
            <p style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px', color: '#1E3A5F', fontWeight: '600',
            }}>{opt.label}</p>
            <p style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '12px', color: '#5B6270', marginTop: '4px',
            }}>{opt.sub}</p>
          </button>
        ))}
      </div>

      {/* Income input */}
      <div style={{ marginBottom: '28px' }}>
        <label style={{
          display: 'block',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '14px', color: '#1E3A5F', fontWeight: '600', marginBottom: '8px',
        }}>
          Household reckonable income
        </label>
        <div style={{ position: 'relative', maxWidth: '340px' }}>
          <span style={{
            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
            fontFamily: "'DM Sans', sans-serif", fontSize: '15px', color: '#5B6270',
            pointerEvents: 'none',
          }}>€</span>
          <input
            type="number" min="0" step="1000"
            className="budget-input"
            style={{ paddingLeft: '28px' }}
            placeholder="e.g. 38000"
            value={income}
            onChange={e => setIncome(e.target.value)}
          />
        </div>
      </div>

      {/* Result */}
      {result && (
        <div style={{
          background: '#FFFFFF', borderRadius: '14px',
          border: `2px solid ${result.colour}22`,
          borderLeft: `4px solid ${result.colour}`,
          padding: '24px 24px',
        }}>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '11px', fontWeight: '700', letterSpacing: '0.08em',
            textTransform: 'uppercase', color: result.colour, marginBottom: '8px',
          }}>
            {!result.feeOnly && !result.over && `Likely eligible: ${result.band} maintenance grant`}
            {result.feeOnly && 'May be eligible: fee contribution only'}
            {result.over && 'Unlikely to be eligible'}
          </p>
          <p style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: '24px', color: '#1E3A5F',
          }}>
            {result.maintenance > 0
              ? `€${result.maintenance.toLocaleString()} / year`
              : (result.feeOnly ? 'Fee contribution only' : 'No maintenance grant')}
          </p>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '13px', color: '#5B6270',
            marginTop: '8px', lineHeight: 1.5,
          }}>
            {result.note}
          </p>
          <a
            href="https://susi.ie"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              marginTop: '16px', height: '40px', padding: '0 20px',
              background: '#1E3A5F', color: '#F5F0E8',
              borderRadius: '8px', textDecoration: 'none',
              fontFamily: "'DM Sans', sans-serif", fontSize: '13px', fontWeight: '600',
            }}
          >
            Apply at susi.ie
          </a>
        </div>
      )}

      {/* Income bands table */}
      <div style={{ marginTop: '32px' }}>
        <p style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '12px', color: '#5B6270', fontWeight: '600',
          textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px',
        }}>
          2026/27 maintenance grant rates
        </p>
        <div className="susi-grid">
          {SUSI_BANDS.map(b => (
            <div key={b.band} style={{
              background: '#FFFFFF', borderRadius: '10px',
              padding: '16px', borderTop: `3px solid ${b.colour}`,
              boxShadow: '0 1px 8px rgba(30,58,95,0.06)',
            }}>
              <p style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '11px', color: '#5B6270', fontWeight: '600',
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                {b.band}
              </p>
              <p style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '15px', color: '#1E3A5F', marginTop: '6px',
              }}>
                €{b.nonadj.toLocaleString()} <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#5B6270' }}>non-adj</span>
              </p>
              <p style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: '15px', color: '#1E3A5F', marginTop: '2px',
              }}>
                €{b.adj.toLocaleString()} <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '11px', color: '#5B6270' }}>adj</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── BudgetingPage ─────────────────────────────────────────────────────────────

export default function BudgetingPage() {
  const launch = useLaunch()
  const [activeTab, setActiveTab] = useState('calculator') // calculator | susi

  return (
    <>
      <Helmet>
        <title>Budgeting Tool | UniBlueprint</title>
        <meta name="description" content="Track your monthly income and expenses, check your SUSI grant eligibility, and get smart money tips. Free for all UniBlueprint users." />
        <meta property="og:title" content="Budgeting Tool | UniBlueprint" />
        <meta property="og:description" content="Track your monthly income and expenses, check your SUSI grant eligibility, and get smart money tips." />
      </Helmet>

      <style>{PAGE_STYLES}</style>

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section style={{
        background: '#1E3A5F', padding: '96px 24px 80px', textAlign: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: [
            'linear-gradient(rgba(245,240,232,0.02) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(245,240,232,0.02) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '48px 48px',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <SectionLabel light>Budgeting Tool</SectionLabel>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 'clamp(32px, 5vw, 52px)', color: '#F5F0E8',
            marginTop: '10px', lineHeight: 1.1,
          }}>
            Budget smarter. Live better.
          </h1>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '17px', color: 'rgba(245,240,232,0.6)',
            marginTop: '16px', maxWidth: '440px',
            margin: '16px auto 0', lineHeight: 1.65,
          }}>
            Track your monthly money, check SUSI eligibility, and make the most of every euro. Free inside the app.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '28px' }}>
            {['Budget tracker', 'SUSI checker', 'Spend breakdown', 'Money tips'].map(pill => (
              <span key={pill} style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '12px', color: 'rgba(245,240,232,0.6)',
                border: '1px solid rgba(245,240,232,0.15)',
                borderRadius: '20px', padding: '5px 14px',
              }}>
                {pill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── TAB BAR ───────────────────────────────────────────────────────── */}
      <div style={{
        background: '#FFFFFF', borderBottom: '1px solid rgba(30,58,95,0.08)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{
          maxWidth: '900px', margin: '0 auto',
          display: 'flex', padding: '0 24px',
        }}>
          {[
            { key: 'calculator', label: 'Budget Calculator' },
            { key: 'susi',       label: 'SUSI Grant Checker' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '14px', fontWeight: '600',
                color: activeTab === tab.key ? '#1E3A5F' : '#5B6270',
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '16px 20px',
                borderBottom: activeTab === tab.key ? '2px solid #1E3A5F' : '2px solid transparent',
                transition: 'color 150ms, border-color 150ms',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <section style={{ background: '#F5F0E8', padding: '56px 24px 96px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>

          {activeTab === 'calculator' ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h2 style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: '32px', color: '#1E3A5F',
                }}>
                  Monthly Budget Calculator
                </h2>
                <p style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: '15px', color: '#5B6270',
                  marginTop: '8px', lineHeight: 1.6,
                }}>
                  Enter your monthly income and expenses to see where you stand.
                </p>
              </div>
              <BudgetCalculator />
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h2 style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: '32px', color: '#1E3A5F',
                }}>
                  SUSI Grant Checker
                </h2>
                <p style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: '15px', color: '#5B6270',
                  marginTop: '8px', lineHeight: 1.6,
                }}>
                  Check if you might be eligible for a SUSI maintenance grant.
                </p>
              </div>
              <div style={{
                background: '#FFFFFF', borderRadius: '16px',
                padding: '32px', boxShadow: '0 2px 12px rgba(30,58,95,0.07)',
              }}>
                <SusiChecker />
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── FULL TOOL IN APP ─────────────────────────────────────────────── */}
      <section style={{ background: '#1E3A5F', padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '18px',
            background: 'rgba(245,240,232,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
            border: '1px solid rgba(245,240,232,0.15)',
          }}>
            <PiggyBank size={28} color="#F5F0E8" />
          </div>
          <SectionLabel light>Inside the app</SectionLabel>
          <h2 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: '36px', color: '#F5F0E8', marginTop: '10px',
          }}>
            The full Budgeting Tool
          </h2>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '16px', color: 'rgba(245,240,232,0.6)',
            marginTop: '12px', lineHeight: 1.65,
          }}>
            The app version saves your budget month-to-month, sends spending alerts, tracks SUSI deadlines, and gives you personalised money tips based on your situation.
          </p>

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: '12px', marginTop: '32px', textAlign: 'left',
          }}>
            {[
              { title: 'Saved budgets', body: 'Track month by month, not just once.' },
              { title: 'Spending alerts', body: 'Set a limit and get notified when you approach it.' },
              { title: 'SUSI reminders', body: 'Never miss a grant deadline again.' },
              { title: 'Money tips', body: 'Personalised to your income and course type.' },
            ].map(f => (
              <div key={f.title} style={{
                background: 'rgba(245,240,232,0.06)',
                border: '1px solid rgba(245,240,232,0.1)',
                borderRadius: '10px', padding: '16px',
              }}>
                <p style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: '15px', color: '#F5F0E8',
                }}>{f.title}</p>
                <p style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: '13px', color: 'rgba(245,240,232,0.5)',
                  marginTop: '4px', lineHeight: 1.5,
                }}>{f.body}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '36px' }}>
            <Link
              to={launch.cta.href}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                height: '52px', padding: '0 32px',
                background: '#F5F0E8', color: '#1E3A5F',
                borderRadius: '8px',
                fontFamily: "'DM Sans', sans-serif", fontSize: '15px', fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              {launch.live ? 'Get the app' : launch.cta.label}
            </Link>
          </div>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '12px', color: 'rgba(245,240,232,0.3)',
            marginTop: '12px',
          }}>
            {launch.live ? 'Free on iOS and Android.' : `Free on iOS and Android from ${LAUNCH_DATE_TEXT}.`}
          </p>
        </div>
      </section>
    </>
  )
}
