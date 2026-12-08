import { useState, useEffect } from 'react'
import { Form, Button } from 'react-bootstrap'

type PayloadFilterProps = {
  disabled?: boolean
  minPayload: number
  onChange: (value: number) => void
}

export function PayloadFilter({ minPayload, onChange, disabled }: PayloadFilterProps) {
  const [value, setValue] = useState(String(minPayload))
  useEffect(() => { setValue(String(minPayload)) }, [minPayload])
  const number = Number(value)
  const valid = value.trim() !== '' && Number.isSafeInteger(number) && number >= 0 && number <= 65000
  return (
    <Form.Group className="filter-block">
      <Form.Label>Минимальная полезная нагрузка: {' '}
        {minPayload.toLocaleString('ru-RU')} кг</Form.Label>
      <Form.Range disabled={disabled} min={0} max={65000} step={100} value={minPayload}
        onChange={(event) => onChange(Number(event.target.value))} />
      <div className="d-flex gap-2 mt-2">
        <Form.Control aria-label="Точное значение минимальной полезной нагрузки" type="number" min={0} max={65000} step={1} value={value} onChange={e => setValue(e.target.value)} disabled={disabled} />
        <Button type="button" disabled={disabled || !valid} onClick={() => onChange(number)}>Применить</Button>
      </div>
    </Form.Group>
  )
}
