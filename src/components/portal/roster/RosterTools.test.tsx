/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'

const api = vi.hoisted(() => ({
  loadPartnerRows: vi.fn(),
  loadCoachRows: vi.fn(),
  loadLogins: vi.fn(),
  savePartnerRow: vi.fn(),
  setPartnerStatus: vi.fn(),
  saveCoachRow: vi.fn(),
  setCoachStatus: vi.fn(),
  loadContact: vi.fn(),
  saveContact: vi.fn(),
  uploadPicture: vi.fn(),
  createLogin: vi.fn(),
  createLoginsBulk: vi.fn(),
}))
vi.mock('./rosterApi', () => api)

import RosterTools from './RosterTools.jsx'

const Tools: any = RosterTools

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset())
  api.loadPartnerRows.mockResolvedValue([])
  api.loadCoachRows.mockResolvedValue([])
  api.loadLogins.mockResolvedValue([{ kind: 'partner', slug: 'camila', has_login: true, login_email: 'camila@uniblueprint.ie' }])
  api.loadContact.mockResolvedValue({ email: '', phone: '', instagram: '', tiktok: '', website: '' })
  api.savePartnerRow.mockResolvedValue(undefined)
  api.setPartnerStatus.mockResolvedValue(undefined)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
})

describe('<RosterTools>', () => {
  it('lists the app partners and searches them', async () => {
    render(<Tools flash={vi.fn()} />)
    expect(await screen.findByText('MPFitness')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Search partners'), { target: { value: 'mpfit' } })
    expect(screen.getByText('MPFitness')).toBeInTheDocument()
    expect(screen.queryByText('Energie Fitness')).not.toBeInTheDocument()
  })

  it('hides a partner after a confirm', async () => {
    render(<Tools flash={vi.fn()} />)
    const name = await screen.findByText('MPFitness')
    const row = name.closest('.rs-row') as HTMLElement
    fireEvent.click(within(row).getByRole('button', { name: 'Hide' }))
    await waitFor(() => expect(api.setPartnerStatus).toHaveBeenCalledWith('mpfitness', 'MPFitness', 'hidden', false))
  })

  it('adds a new partner as a draft with an id made from the name', async () => {
    render(<Tools flash={vi.fn()} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add a partner' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Tuam Fitness' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(api.savePartnerRow).toHaveBeenCalled())
    const [id, row, isNew] = api.savePartnerRow.mock.calls[0]
    expect(id).toBe('tuam-fitness')
    expect(isNew).toBe(true)
    expect(row).toMatchObject({ brand: 'Tuam Fitness', status: 'draft' })
    expect(api.saveContact).not.toHaveBeenCalled()
  })

  it('refuses a new partner with no name', async () => {
    render(<Tools flash={vi.fn()} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add a partner' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Add the partner name.')).toBeInTheDocument()
    expect(api.savePartnerRow).not.toHaveBeenCalled()
  })

  it('shows a new password once and drops it on close', async () => {
    api.createLogin.mockResolvedValue({ kind: 'partner', slug: 'energie', email: 'energie@uniblueprint.ie', created: true, password: 'Zq7-test-PASSWORD-x' })
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    render(<Tools flash={vi.fn()} />)
    fireEvent.click(await screen.findByRole('tab', { name: 'Logins' }))
    const name = await screen.findByText('Energie Fitness')
    fireEvent.click(within(name.closest('.rs-row') as HTMLElement).getByRole('button', { name: 'Create login' }))
    expect(await screen.findByText('Zq7-test-PASSWORD-x')).toBeInTheDocument()
    expect(api.createLogin).toHaveBeenCalledWith(expect.objectContaining({ kind: 'partner', slug: 'energie', email: 'energie@uniblueprint.ie' }), { reset: false })
    fireEvent.click(screen.getByRole('button', { name: 'Copy password' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('Zq7-test-PASSWORD-x'))
    fireEvent.click(screen.getByRole('button', { name: /I have saved them/ }))
    expect(screen.queryByText('Zq7-test-PASSWORD-x')).not.toBeInTheDocument()
  })

  it('creates all missing logins in batches and shows every password', async () => {
    api.createLoginsBulk.mockImplementation(async (targets: any[]) => targets.map((t) => ({ kind: t.kind, slug: t.slug, email: t.email, created: true, password: `pw-${t.slug}` })))
    render(<Tools flash={vi.fn()} />)
    fireEvent.click(await screen.findByRole('tab', { name: 'Logins' }))
    const btn = await screen.findByRole('button', { name: /Create all missing logins/ })
    fireEvent.click(btn)
    expect(await screen.findByText('pw-coach-2')).toBeInTheDocument()
    expect(api.createLoginsBulk.mock.calls.every((c) => c[0].length <= 40)).toBe(true)
    // Coming soon partners are not in the bulk.
    expect(screen.queryByText('pw-mbcuts')).not.toBeInTheDocument()
  })

  it('explains when the tables are not there yet', async () => {
    api.loadPartnerRows.mockRejectedValue(new Error('relation "public.roster_partners" does not exist'))
    render(<Tools flash={vi.fn()} />)
    expect(await screen.findByText(/Ask Tech to apply the roster migrations/)).toBeInTheDocument()
  })
})
