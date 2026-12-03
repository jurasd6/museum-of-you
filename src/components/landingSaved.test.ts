// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { MuseumDataError } from '../profiles'
import { LandingPage } from './LandingPage'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('LandingPage saved museums & file import', () => {
  it('lists saved museums as plain text, opens them, and requires confirmation for delete and delete all', async () => {
    const onOpenSavedMuseum = vi.fn()
    const onDeleteSavedMuseum = vi.fn()
    const onDeleteAllMuseums = vi.fn()

    render(
      createElement(LandingPage, {
        onStartOnboarding: vi.fn(),
        savedMuseums: [
          {
            profileId: 'prof-1',
            id: 'main',
            updatedAt: 1733200000000,
            name: '<b>Łódź Museum</b>',
          },
        ],
        onOpenSavedMuseum,
        onDeleteSavedMuseum,
        onDeleteAllMuseums,
      }),
    )

    const row = screen.getByTestId('saved-museum-row-prof-1')
    expect(row.textContent).toContain('<b>Łódź Museum</b>')
    expect(row.querySelector('b')).toBeNull()

    fireEvent.click(screen.getByTestId('open-saved-prof-1'))
    expect(onOpenSavedMuseum).toHaveBeenCalledWith('prof-1', 'main')

    // Single delete requires confirmation
    fireEvent.click(screen.getByTestId('delete-saved-prof-1'))
    expect(onDeleteSavedMuseum).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('confirm-delete-saved-prof-1'))
    expect(onDeleteSavedMuseum).toHaveBeenCalledWith('prof-1')

    // Delete all requires confirmation
    fireEvent.click(screen.getByTestId('delete-all-btn'))
    expect(onDeleteAllMuseums).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('delete-all-confirm-btn'))
    expect(onDeleteAllMuseums).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['too-large', '5 MiB'],
    ['invalid-json', 'JSON'],
    ['invalid-schema', 'valid Museum of You format'],
    ['unsupported-version', 'unsupported version'],
  ] as const)('shows readable error alert when import fails with %s', async (code, expectedText) => {
    const onImportFile = vi.fn().mockRejectedValue(new MuseumDataError(code))

    render(
      createElement(LandingPage, {
        onStartOnboarding: vi.fn(),
        onImportFile,
      }),
    )

    const input = screen.getByTestId('import-file-input') as HTMLInputElement
    const file = new File(['bad'], 'broken.museum', { type: 'application/json' })
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      const alert = screen.getByTestId('import-error-alert')
      expect(alert.textContent).toContain(expectedText)
    })
  })

  it('displays broken share link error banner and dismisses it', () => {
    const onDismissHashError = vi.fn()
    render(
      createElement(LandingPage, {
        onStartOnboarding: vi.fn(),
        hashErrorCode: 'invalid-fragment',
        onDismissHashError,
      }),
    )

    expect(screen.getByTestId('hash-error-banner').textContent).toContain(
      'incomplete or corrupted',
    )
    fireEvent.click(screen.getByTestId('hash-error-dismiss-btn'))
    expect(onDismissHashError).toHaveBeenCalledTimes(1)
  })
})
