// Consumer of the packed library: every public entry point is imported the
// way an application would, so a broken exports map, missing .d.ts or leaked
// dependency fails the type-check or the build.
import {
  BrandMark,
  BrandProvider,
  SidebarLayout,
  ThemeProvider,
  cn,
  createAppRouter,
  useTheme,
} from '@astekgroup/react-shadcn-ui-template'
import {
  Button,
  buttonVariants,
} from '@astekgroup/react-shadcn-ui-template/ui/button'
import { useIsMobile } from '@astekgroup/react-shadcn-ui-template/hooks/use-mobile'
import { manifest as dashboardKit } from '@astekgroup/react-shadcn-ui-template/kits/dashboard'
import { cn as libCn } from '@astekgroup/react-shadcn-ui-template/lib'
import { LoginPage } from '@astekgroup/react-shadcn-ui-template/pages'
import { StyleProvider } from '@astekgroup/react-shadcn-ui-template/providers'
import {
  LandingLayout,
  TopbarLayout,
} from '@astekgroup/react-shadcn-ui-template/layouts'
import '@astekgroup/react-shadcn-ui-template/styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './app.css'

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      className={cn(buttonVariants({ variant: 'outline' }), 'm-2')}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      {resolvedTheme}
    </Button>
  )
}

const router = createAppRouter({
  home: (
    <SidebarLayout title="Consumer">
      <ThemeButton />
      <BrandMark />
    </SidebarLayout>
  ),
})

// Referenced so the layouts entry is really part of the type-check.
export const layouts = { LandingLayout, TopbarLayout }
// Same for the hooks, kits, lib and pages entries (never imported otherwise).
export const others = { useIsMobile, dashboardKit, libCn, LoginPage }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <StyleProvider>
        <BrandProvider brand={{ name: 'Consumer' }}>
          <RouterProvider router={router} />
        </BrandProvider>
      </StyleProvider>
    </ThemeProvider>
  </StrictMode>
)
