import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

describe('Button', () => {
  it('defaults to the default variant and size', () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('data-variant', 'default')
    expect(button).toHaveAttribute('data-size', 'default')
  })

  it.each(['destructive', 'outline', 'secondary', 'ghost', 'link'] as const)(
    'applies the %s variant',
    (variant) => {
      render(<Button variant={variant}>x</Button>)
      expect(screen.getByRole('button')).toHaveAttribute(
        'data-variant',
        variant
      )
    }
  )

  it('applies the size and merges a custom class', () => {
    render(
      <Button size="icon" className="custom" aria-label="Add">
        +
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Add' })
    expect(button).toHaveAttribute('data-size', 'icon')
    expect(button).toHaveClass('custom', 'size-9')
  })

  it('calls onClick, and not when disabled', async () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Go</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renders its child element instead of a button with asChild', () => {
    render(
      <Button asChild>
        <a href="/x">Link</a>
      </Button>
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute(
      'data-slot',
      'button'
    )
  })
})

describe('Dialog', () => {
  function setup() {
    return render(
      <>
        <button>before</button>
        <Dialog>
          <DialogTrigger asChild>
            <button>Open</button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
            <button>first</button>
            <button>second</button>
          </DialogContent>
        </Dialog>
        <button>after</button>
      </>
    )
  }

  it('opens on trigger, labelled by its title, and closes on Escape', async () => {
    setup()
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(screen.getByText('Open'))
    const dialog = await screen.findByRole('dialog', { name: 'Title' })
    expect(dialog).toHaveAccessibleDescription('Description')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    // Focus returns to the trigger.
    expect(screen.getByText('Open')).toHaveFocus()
  })

  it('hides the page behind it from assistive technology while open', async () => {
    setup()
    expect(screen.getByRole('button', { name: 'before' })).toBeVisible()
    await userEvent.click(screen.getByText('Open'))
    await screen.findByRole('dialog')
    expect(screen.queryByRole('button', { name: 'before' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'after' })).toBeNull()
  })

  it('traps the focus inside while open', async () => {
    setup()
    await userEvent.click(screen.getByText('Open'))
    const dialog = await screen.findByRole('dialog')
    const inside = () => dialog.contains(document.activeElement)
    expect(inside()).toBe(true)

    // Focus pushed outside (here, programmatically) is brought back.
    act(() => screen.getByText('before').focus())
    expect(inside()).toBe(true)

    for (let i = 0; i < 8; i++) {
      await userEvent.tab()
      expect(inside()).toBe(true)
    }
    for (let i = 0; i < 8; i++) {
      await userEvent.tab({ shift: true })
      expect(inside()).toBe(true)
    }
    expect(screen.getByText('before')).not.toHaveFocus()
    expect(screen.getByText('after')).not.toHaveFocus()
  })
})

describe('Tabs', () => {
  function setup() {
    return render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
          <TabsTrigger value="c">Gamma</TabsTrigger>
        </TabsList>
        <TabsContent value="a">panel a</TabsContent>
        <TabsContent value="b">panel b</TabsContent>
        <TabsContent value="c">panel c</TabsContent>
      </Tabs>
    )
  }

  it('selects the default tab and shows its panel', () => {
    setup()
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByText('panel a')).toBeVisible()
    expect(screen.queryByText('panel b')).toBeNull()
  })

  it('moves and activates with the arrow keys, wrapping around', async () => {
    setup()
    await userEvent.tab()
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus()

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByText('panel b')).toBeVisible()

    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus()

    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus()
    expect(screen.getByText('panel c')).toBeVisible()
  })

  it('jumps to the ends with Home and End', async () => {
    setup()
    await userEvent.tab()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus()
  })
})
