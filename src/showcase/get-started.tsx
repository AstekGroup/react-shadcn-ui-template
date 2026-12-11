import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  LayoutDashboard,
  Rocket,
  ShoppingBag,
  Sparkles,
  Terminal,
} from 'lucide-react'

const REPO_URL = 'https://github.com/AstekGroup/react-shadcn-ui-template'
const PACKAGE = '@astekgroup/react-shadcn-ui-template'

type KitId = 'dashboard' | 'saas' | 'ecommerce' | 'landing'
type StyleId =
  'default' | 'react-bits' | 'magic-ui' | 'aceternity' | 'animate-ui'

interface KitOption {
  id: KitId
  label: string
  description: string
  icon: React.ElementType
  layout: string
  color: string
}

interface StyleOption {
  id: StyleId
  label: string
  description: string
  badge?: string
  color: string
}

const kits: KitOption[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Admin dashboard with analytics, charts, and data tables',
    icon: LayoutDashboard,
    layout: 'sidebar',
    color: 'text-blue-500',
  },
  {
    id: 'saas',
    label: 'SaaS',
    description: 'SaaS application with users, billing, and onboarding',
    icon: Rocket,
    layout: 'sidebar',
    color: 'text-violet-500',
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    description: 'Online store with product catalog, cart, and orders',
    icon: ShoppingBag,
    layout: 'topbar',
    color: 'text-emerald-500',
  },
  {
    id: 'landing',
    label: 'Landing',
    description: 'Marketing landing page with pricing and testimonials',
    icon: Sparkles,
    layout: 'landing',
    color: 'text-orange-500',
  },
]

const styles: StyleOption[] = [
  {
    id: 'default',
    label: 'Shadcn Default',
    description:
      'Clean and minimal — pure Shadcn UI components, no extra animations',
    color: 'text-foreground',
  },
  {
    id: 'react-bits',
    label: 'React Bits',
    description: '180+ animated and interactive components from reactbits.dev',
    badge: 'Popular',
    color: 'text-violet-500',
  },
  {
    id: 'magic-ui',
    label: 'Magic UI',
    description: '50+ magical effects: particles, marquee, orbiting circles',
    color: 'text-pink-500',
  },
  {
    id: 'aceternity',
    label: 'Aceternity',
    description: 'Spotlight, 3D cards, lamp effects, and aurora backgrounds',
    color: 'text-cyan-500',
  },
  {
    id: 'animate-ui',
    label: 'Animate UI',
    description: 'Flip cards, liquid buttons, magnetic effects, morphing text',
    color: 'text-amber-500',
  },
]

function buildPrompt(kit: KitOption, style: StyleOption): string {
  const styleNote =
    style.id === 'default'
      ? 'No extra style: pure shadcn UI components.'
      : `Visual style: **${style.label}**. It is a showcase variation (\`?style=${style.id}\`): it is not exported by the package, so treat it as a visual reference to reproduce in the project.`

  return `# Setup: ${kit.label} Kit with ${PACKAGE}

I want to use the **${kit.label}** starter kit of the library \`${PACKAGE}\`
in my Vite + React project (React 19, React Router 7, Tailwind CSS 4).

Repository: ${REPO_URL}

## Step 1: Install the package from GitHub Packages

Add the registry of the scope to my project \`.npmrc\`. The token comes from the
environment: never write its value in a file or in this conversation (it is a
personal access token with the \`read:packages\` scope).

\`\`\`ini
@astekgroup:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}
\`\`\`

\`\`\`bash
pnpm add ${PACKAGE} react react-dom react-router tw-animate-css
pnpm add -D tailwindcss @tailwindcss/vite
\`\`\`

## Step 2: Wire the styles

In my Tailwind entry CSS file (the one with \`@import 'tailwindcss'\`):

\`\`\`css
@import 'tailwindcss';
@import 'tw-animate-css';
@import '${PACKAGE}/styles.css';

/* Path relative to this CSS file: adjust it. */
@source '../node_modules/${PACKAGE}/dist';
\`\`\`

## Step 3: Define the design tokens

\`styles.css\` defines no color. In the same CSS file, define every token in
\`:root\` and \`.dark\` as complete colors (for example \`oklch(...)\`):
\`--radius\`, \`--background\`, \`--foreground\`, \`--card\`, \`--card-foreground\`,
\`--popover\`, \`--popover-foreground\`, \`--primary\`, \`--primary-foreground\`,
\`--secondary\`, \`--secondary-foreground\`, \`--muted\`, \`--muted-foreground\`,
\`--accent\`, \`--accent-foreground\`, \`--destructive\`, \`--border\`, \`--input\`,
\`--ring\`, \`--chart-1\` to \`--chart-5\`, \`--sidebar\`, \`--sidebar-foreground\`,
\`--sidebar-primary\`, \`--sidebar-primary-foreground\`, \`--sidebar-accent\`,
\`--sidebar-accent-foreground\`, \`--sidebar-border\`, \`--sidebar-ring\`.
The neutral palette of the template is in \`src/index.css\` of ${REPO_URL}.

## Step 4: Mount the providers and the router

\`\`\`tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import {
  BrandProvider,
  ThemeProvider,
  createAppRouter,
} from '${PACKAGE}'
import './app.css'

const router = createAppRouter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="my-app-theme">
      <BrandProvider brand={{ name: 'My product' }}>
        <RouterProvider router={router} />
      </BrandProvider>
    </ThemeProvider>
  </StrictMode>
)
\`\`\`

Then add the anti-flash script of the README ("Avoiding the flash of the wrong
theme") to \`index.html\`, with the same storage key and default theme.

## Step 5: Verify

\`\`\`bash
pnpm dev   # http://localhost:5173
\`\`\`

## Kit details

- **Starter kit**: ${kit.label}: ${kit.description}
- **Default layout**: ${kit.layout} (the \`?layout=\` URL param overrides it)
- ${styleNote}
- **Routes**: \`createAppRouter()\` already serves \`/kit/${kit.id}\`, the
  authentication pages (\`/auth/login\`, \`/auth/signup\`,
  \`/auth/forgot-password\`) and the settings (\`/kit/${kit.id}/settings\`)
  (the landing kit has no settings). \`createAppRouter({ home: <Home /> })\`
  replaces the default redirect at \`/\`.
- **Direct imports**: \`import { manifest } from '${PACKAGE}/kits/${kit.id}'\`
- The kit pages show fixed English copy and mock data: they are not configurable.

Full documentation: ${REPO_URL}#readme`
}

export function GetStarted() {
  const [selectedKit, setSelectedKit] = useState<KitOption | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<StyleOption | null>(null)
  const [copied, setCopied] = useState(false)

  const prompt =
    selectedKit && selectedStyle
      ? buildPrompt(selectedKit, selectedStyle)
      : null

  const handleCopy = () => {
    if (!prompt) return
    navigator.clipboard
      .writeText(prompt)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => setCopied(false))
  }

  const step1Done = selectedKit !== null
  const step2Done = selectedStyle !== null
  const allDone = step1Done && step2Done

  return (
    <div className="container mx-auto space-y-12 px-6 py-8">
      {/* Header */}
      <div className="space-y-4">
        <Badge variant="secondary">Get Started</Badge>
        <h1 className="text-3xl font-bold tracking-tight">
          Set up your template
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Choose your starter kit and visual style. We'll generate a
          ready-to-use AI prompt that you can paste into{' '}
          <strong className="text-foreground">Cursor</strong> or{' '}
          <strong className="text-foreground">Claude Code</strong> — it will
          install the published package, wire the styles and tokens, and mount
          the providers and the router.
        </p>
      </div>

      <Separator />

      {/* Step 1 — Choose kit */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <StepBadge number={1} done={step1Done} />
          <h2 className="text-xl font-semibold">Choose your starter kit</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kits.map((kit) => {
            const isSelected = selectedKit?.id === kit.id
            return (
              <button
                key={kit.id}
                onClick={() => setSelectedKit(kit)}
                className={cn(
                  'relative flex flex-col items-start gap-3 rounded-xl border p-5 text-left transition-all hover:border-primary/50 hover:shadow-sm',
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border bg-card'
                )}
              >
                {isSelected && (
                  <CheckCircle2 className="absolute right-4 top-4 h-4 w-4 text-primary" />
                )}
                <kit.icon className={cn('h-6 w-6', kit.color)} />
                <div>
                  <div className="font-semibold">{kit.label}</div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {kit.description}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {kit.layout} layout
                </Badge>
              </button>
            )
          })}
        </div>
      </section>

      <Separator />

      {/* Step 2 — Choose style */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <StepBadge number={2} done={step2Done} />
          <h2 className="text-xl font-semibold">Choose your visual style</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {styles.map((style) => {
            const isSelected = selectedStyle?.id === style.id
            return (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style)}
                className={cn(
                  'relative flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition-all hover:border-primary/50 hover:shadow-sm',
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border bg-card'
                )}
              >
                {isSelected && (
                  <CheckCircle2 className="absolute right-4 top-4 h-4 w-4 text-primary" />
                )}
                <div className="flex items-center gap-2">
                  <span className={cn('text-sm font-semibold', style.color)}>
                    {style.label}
                  </span>
                  {style.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {style.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {style.description}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      <Separator />

      {/* Step 3 — Generated prompt */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <StepBadge number={3} done={allDone} />
          <h2 className="text-xl font-semibold">Copy your AI prompt</h2>
        </div>

        {!allDone ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30">
            <p className="text-sm text-muted-foreground">
              {!step1Done
                ? 'Select a starter kit above to continue'
                : 'Select a visual style above to generate the prompt'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm">
              <Terminal className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">
                Prompt configured for:
              </span>
              <Badge variant="secondary">{selectedKit.label} kit</Badge>
              <span className="text-muted-foreground">+</span>
              <Badge variant="secondary">{selectedStyle.label} style</Badge>
            </div>

            {/* Code block */}
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="text-xs text-muted-foreground font-medium">
                  AI Setup Prompt — paste into Cursor or Claude Code
                </span>
                <Button
                  size="sm"
                  variant={copied ? 'default' : 'outline'}
                  className="h-7 gap-1.5 text-xs"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-3 w-3" />
                      Copy prompt
                    </>
                  )}
                </Button>
              </div>
              <pre className="max-h-[480px] overflow-y-auto p-4 text-xs leading-relaxed">
                <code className="text-foreground whitespace-pre-wrap break-words">
                  {prompt}
                </code>
              </pre>
            </div>

            {/* Instructions */}
            <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground space-y-1.5">
              <p className="font-medium text-foreground">
                How to use this prompt:
              </p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Click <strong className="text-foreground">Copy prompt</strong>{' '}
                  above
                </li>
                <li>
                  Open a <strong className="text-foreground">Cursor</strong>{' '}
                  chat or a{' '}
                  <strong className="text-foreground">Claude Code</strong>{' '}
                  session in your target project
                </li>
                <li>
                  Paste the prompt — the AI will install the package and set up
                  your project (it needs a GitHub token with{' '}
                  <code className="rounded bg-muted px-1">read:packages</code>{' '}
                  in your environment, never in the chat)
                </li>
                <li>
                  Run <code className="rounded bg-muted px-1">pnpm dev</code>
                </li>
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function StepBadge({ number, done }: { number: number; done: boolean }) {
  return (
    <div
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
        done
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted text-muted-foreground'
      )}
    >
      {done ? <Check className="h-3.5 w-3.5" /> : number}
    </div>
  )
}
