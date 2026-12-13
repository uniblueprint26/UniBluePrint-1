/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

const api = vi.hoisted(() => ({
  listIssues: vi.fn(),
  listTemplates: vi.fn(),
  createIssue: vi.fn(),
  deleteIssue: vi.fn(),
  deleteTemplate: vi.fn(),
}))
vi.mock('./weeklyApi', () => api)

const auth = vi.hoisted(() => ({ roles: ['founder'] as string[] }))
vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ hasRole: (r: string) => auth.roles.includes(r) }),
}))

import WeeklyTools from './WeeklyTools.jsx'
import IssueList from './IssueList.jsx'

const Tools: any = WeeklyTools
const List: any = IssueList

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset())
  auth.roles = ['founder']
  api.listIssues.mockResolvedValue([
    { id: 'i1', issue_number: 1, theme: 'Ireland 2026', week_of: '2026-12-28', published: true, publish_at: null, preview_only: false, review_status: 'draft', reading_minutes: 12 },
    { id: 'i2', issue_number: 2, theme: 'Back in the swing', week_of: '2027-01-04', published: false, preview_only: false, review_status: 'ready' },
  ])
  api.listTemplates.mockResolvedValue([])
  api.createIssue.mockResolvedValue('new-id')
  vi.spyOn(window, 'confirm').mockReturnValue(true)
})

describe('<WeeklyTools>', () => {
  it('shows the card to the founder and to operations', () => {
    render(<Tools flash={vi.fn()} />)
    expect(screen.getByText('The Weekly Blueprint')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open the editor' })).toBeInTheDocument()
  })

  it('shows the card to operations', () => {
    auth.roles = ['operations']
    render(<Tools flash={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Open the editor' })).toBeInTheDocument()
  })

  it('hides the card from anyone else', () => {
    auth.roles = ['codirector']
    render(<Tools flash={vi.fn()} />)
    expect(screen.queryByText('The Weekly Blueprint')).not.toBeInTheDocument()
  })
})

describe('<IssueList>', () => {
  it('lists issues with a plain status on each', async () => {
    render(<List onOpen={vi.fn()} flash={vi.fn()} />)
    expect(await screen.findByText(/Issue 1: Ireland 2026/)).toBeInTheDocument()
    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(screen.getByText('Ready for review')).toBeInTheDocument()
  })

  it('only offers Delete on an unpublished draft', async () => {
    render(<List onOpen={vi.fn()} flash={vi.fn()} />)
    await screen.findByText(/Issue 2: Back in the swing/)
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1)
  })

  it('starts a new issue from a template and opens it', async () => {
    const onOpen = vi.fn()
    render(<List onOpen={onOpen} flash={vi.fn()} />)
    await screen.findByText(/Issue 1/)
    fireEvent.click(screen.getByRole('button', { name: 'New issue' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create draft' }))
    await waitFor(() => expect(api.createIssue).toHaveBeenCalled())
    const arg = api.createIssue.mock.calls[0][0]
    expect(arg.layout.pages.length).toBeGreaterThan(0)
    expect(arg.weekOf).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith('new-id'))
  })

  it('shows the error in words when the list cannot load', async () => {
    api.listIssues.mockRejectedValue(new Error('The weekly editor is not set up yet.'))
    render(<List onOpen={vi.fn()} flash={vi.fn()} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('not set up yet')
  })
})
