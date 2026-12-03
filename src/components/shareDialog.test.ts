// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { fixture } from '../profiles/fixtures.test-data'
import * as sharingModule from '../sharing'
import { MuseumDataError } from '../profiles'
import { ShareDialog } from './ShareDialog'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  useAppStore.getState().setLocale('en')
})

describe('ShareDialog', () => {
  it('starts with nothing private selected, shows D-014 warning before copying, and updates live preview', async () => {
    const snapshot = fixture()

    render(
      createElement(ShareDialog, {
        open: true,
        snapshot,
        onClose: vi.fn(),
      }),
    )

    // Atrium required & checked; other rooms unchecked; all stats unchecked by default
    const atriumCb = screen.getByTestId('share-room-atrium') as HTMLInputElement
    const habitsCb = screen.getByTestId('share-room-habits') as HTMLInputElement
    const coffeeCb = screen.getByTestId('share-stat-coffee.total') as HTMLInputElement
    expect(atriumCb.checked).toBe(true)
    expect(atriumCb.disabled).toBe(true)
    expect(habitsCb.checked).toBe(false)
    expect(coffeeCb.checked).toBe(false)

    // Public seed differs from private seed
    const publicSeed = Number(screen.getByTestId('share-public-seed').textContent)
    expect(publicSeed).not.toBe(snapshot.config.seed)

    // D-014 warning is visible BEFORE copy button in DOM order
    const warning = screen.getByTestId('share-d014-warning')
    const copyBtn = screen.getByTestId('share-copy-btn')
    expect(warning.textContent).toContain('Anyone with the link can read the data inside it')
    expect(warning.compareDocumentPosition(copyBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    // Select Habits room + coffee.total stat
    fireEvent.click(habitsCb)
    fireEvent.click(coffeeCb)
    expect(habitsCb.checked).toBe(true)
    expect(coffeeCb.checked).toBe(true)

    // Live preview includes approved statistic and room
    const preview = screen.getByTestId('share-preview')
    expect(preview.textContent).toContain('Hall of Habits')
    expect(preview.textContent).toContain('coffee.total')

    // Unchecking one input excludes the entire statistic
    const ageInputCb = screen.getByTestId('share-stat-input-coffee.total-age') as HTMLInputElement
    fireEvent.click(ageInputCb)
    expect((screen.getByTestId('share-stat-coffee.total') as HTMLInputElement).checked).toBe(false)
    expect(preview.textContent).not.toContain('coffee.total (declared.coffee)')

    // Re-check coffee.total and toggle exact JSON view
    fireEvent.click(coffeeCb)
    fireEvent.click(screen.getByTestId('share-toggle-json-btn'))
    const jsonPre = screen.getByTestId('share-preview-json')
    expect(jsonPre.textContent).toContain('"coffee.total"')
    expect(jsonPre.textContent).not.toContain('private-alias')

    // Copy link generates #m=... URL
    const encodeSpy = vi
      .spyOn(sharingModule, 'encodeShareFragment')
      .mockResolvedValue('#m=0.1.testfragment')
    fireEvent.click(copyBtn)

    await waitFor(() => {
      const urlInput = screen.getByTestId('share-generated-url') as HTMLInputElement
      expect(urlInput.value).toContain('#m=0.1.testfragment')
    })
    expect(encodeSpy).toHaveBeenCalledTimes(1)
  })

  it('shows Polish D-014 wording and url-too-long public file fallback message', async () => {
    useAppStore.getState().setLocale('pl')
    const snapshot = fixture()

    render(
      createElement(ShareDialog, {
        open: true,
        snapshot,
        onClose: vi.fn(),
      }),
    )

    expect(screen.getByTestId('share-d014-warning').textContent).toContain(
      'Każdy, kto ma link, może odczytać zawarte w nim dane. Link nie jest szyfrowany.',
    )

    vi.spyOn(sharingModule, 'encodeShareFragment').mockRejectedValue(
      new MuseumDataError('url-too-long'),
    )
    fireEvent.click(screen.getByTestId('share-copy-btn'))

    await waitFor(() => {
      const alert = screen.getByTestId('share-error-alert')
      expect(alert.textContent).toContain('publiczny plik')
    })
  })
})
