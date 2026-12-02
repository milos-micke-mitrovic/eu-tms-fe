import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Upload } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Spinner } from '@/shared/ui/spinner'
import { useImportNhmCodes } from '../api/use-codebooks'

export function NhmImportButton() {
  const { t } = useTranslation('codebooks')
  const inputRef = useRef<HTMLInputElement>(null)
  const importMutation = useImportNhmCodes()

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file
    if (file) importMutation.mutate(file)
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={importMutation.isPending}
      >
        {importMutation.isPending ? (
          <Spinner className="mr-2 size-4" />
        ) : (
          <Upload className="mr-2 size-4" />
        )}
        {t('nhm.import')}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleFile}
      />
    </>
  )
}
