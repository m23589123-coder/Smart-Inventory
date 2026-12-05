import { SearchX } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { useApp } from '../state/context'

export default function NotFound() {
  const { t } = useApp()
  return (
    <section className="card">
      <EmptyState
        icon={SearchX}
        title={t('404.title')}
        text={t('404.text')}
        action={
          <Button variant="primary" to="/">
            {t('404.home')}
          </Button>
        }
      />
    </section>
  )
}
