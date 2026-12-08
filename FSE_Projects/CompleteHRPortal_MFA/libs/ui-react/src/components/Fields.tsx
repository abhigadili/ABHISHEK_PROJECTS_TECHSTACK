import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Controller, useForm, type Control, type FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Autocomplete from '@mui/material/Autocomplete';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import CircularProgress from '@mui/material/CircularProgress';
import { fullRowKeys, type FieldDef } from '@hrp/api-contract';
import { titleCase } from '@hrp/utils';
import { useT } from '../host';
import { useDirectory, useEmployeeMap } from '../hooks';

const RichText = lazy(() => import('./RichText'));

export function EmployeePicker({
  value,
  onChange,
  label,
  error,
  helperText,
  disabled,
}: {
  value?: string | null;
  onChange: (id: string | null) => void;
  label: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
}) {
  const [q, setQ] = useState('');
  const dir = useDirectory(q, 20);
  const map = useEmployeeMap();
  const options = useMemo(() => {
    const list = dir.data?.content ?? [];
    const sel = value && map.data?.[value];
    return sel && !list.some((e) => e.id === sel.id) ? [sel, ...list] : list;
  }, [dir.data, map.data, value]);
  const current = value ? map.data?.[value] ?? options.find((o) => o.id === value) ?? null : null;
  return (
    <Autocomplete
      options={options}
      value={current}
      disabled={disabled}
      loading={dir.isFetching}
      filterOptions={(x) => x}
      getOptionLabel={(o) => `${o.fullName} (${o.employeeCode})`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      onInputChange={(_, v, reason) => reason === 'input' && setQ(v)}
      onChange={(_, v) => onChange(v?.id ?? null)}
      renderInput={(p) => (
        <TextField
          {...p}
          label={label}
          error={error}
          helperText={helperText}
          InputProps={{
            ...p.InputProps,
            endAdornment: (
              <>
                {dir.isFetching ? <CircularProgress size={16} /> : null}
                {p.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
}

export function FieldInput({ f, control, error }: { f: FieldDef; control: Control<any>; error?: string }) {
  const t = useT();
  const label = f.label + (f.required ? ' *' : '');
  return (
    <Controller
      name={f.key}
      control={control}
      render={({ field }) => {
        const common = { label, error: !!error, helperText: error || f.hint };
        switch (f.type) {
          case 'select':
            return (
              <TextField select {...common} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value)}>
                {!f.required && <MenuItem value="">—</MenuItem>}
                {f.choices
                  ? f.choices.map((o) => (
                      <MenuItem key={o.value} value={o.value}>
                        {o.label}
                      </MenuItem>
                    ))
                  : (f.options ?? []).map((o) => (
                      <MenuItem key={o} value={o}>
                        {titleCase(o)}
                      </MenuItem>
                    ))}
              </TextField>
            );
          case 'textarea':
            return (
              <TextField
                {...common}
                multiline
                minRows={3}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value)}
              />
            );
          case 'richtext':
            return (
              <div>
                <InputLabel shrink sx={{ position: 'static', mb: 0.5, fontSize: 12 }}>
                  {label}
                </InputLabel>
                <Suspense fallback={<CircularProgress size={20} />}>
                  <RichText value={field.value ?? ''} onChange={field.onChange} />
                </Suspense>
                {(error || f.hint) && <FormHelperText error={!!error}>{error || f.hint}</FormHelperText>}
              </div>
            );
          case 'number':
          case 'money':
            return (
              <TextField
                {...common}
                type="number"
                inputProps={{ step: f.type === 'money' ? '0.01' : 'any' }}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
              />
            );
          case 'date':
            return (
              <TextField
                {...common}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value)}
              />
            );
          case 'datetime':
            return (
              <TextField
                {...common}
                type="datetime-local"
                InputLabelProps={{ shrink: true }}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value)}
              />
            );
          case 'bool':
            return (
              <FormControlLabel
                control={<Switch checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                label={f.label}
              />
            );
          case 'rating':
            return (
              <div>
                <InputLabel shrink sx={{ position: 'static', fontSize: 12 }}>
                  {label}
                </InputLabel>
                <Rating value={Number(field.value) || 0} onChange={(_, v) => field.onChange(v)} />
              </div>
            );
          case 'tags':
            return (
              <Autocomplete
                multiple
                freeSolo
                options={[] as string[]}
                value={Array.isArray(field.value) ? field.value : []}
                onChange={(_, v) => field.onChange(v)}
                renderTags={(v, getTagProps) =>
                  v.map((o, i) => (
                    <Chip variant="outlined" size="small" label={o} {...getTagProps({ index: i })} key={o + i} />
                  ))
                }
                renderInput={(p) => <TextField {...p} {...common} placeholder={t('common.add')} />}
              />
            );
          case 'employee':
            return (
              <EmployeePicker
                label={label}
                value={field.value}
                onChange={field.onChange}
                error={!!error}
                helperText={error || f.hint}
              />
            );
          case 'email':
            return (
              <TextField
                {...common}
                type="email"
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value)}
              />
            );
          default:
            return <TextField {...common} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value)} />;
        }
      }}
    />
  );
}

export function buildSchema(fields: FieldDef[], t: (k: string, f?: string) => string) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    const req = t('val.required');
    let s: z.ZodTypeAny;
    switch (f.type) {
      case 'number':
      case 'money':
      case 'rating':
        s = f.required
          ? z.coerce.number({ invalid_type_error: req, required_error: req })
          : z
              .union([z.literal(''), z.coerce.number()])
              .optional()
              .nullable();
        break;
      case 'bool':
        s = z.boolean().optional();
        break;
      case 'tags':
        s = f.required ? z.array(z.string()).min(1, req) : z.array(z.string()).optional();
        break;
      case 'email':
        s = f.required
          ? z.string({ required_error: req }).min(1, req).email(t('val.email'))
          : z
              .union([z.literal(''), z.string().email(t('val.email'))])
              .optional()
              .nullable();
        break;
      default:
        s = f.required
          ? z.string({ required_error: req, invalid_type_error: req }).min(1, req)
          : z.any().optional().nullable();
    }
    shape[f.key] = s;
  }
  return z.object(shape).passthrough();
}

export interface FormDialogProps {
  open: boolean;
  title: string;
  fields: FieldDef[];
  defaults?: Record<string, any>;
  submitLabel?: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg';
  onSubmit: (values: Record<string, any>) => Promise<void> | void;
  onClose: () => void;
}

export function FormDialog({
  open,
  title,
  fields,
  defaults,
  submitLabel,
  maxWidth = 'md',
  onSubmit,
  onClose,
}: FormDialogProps) {
  const t = useT();
  const full = useMemo(() => fullRowKeys(fields), [fields]);
  const schema = useMemo(() => buildSchema(fields, t), [fields, t]);
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({ resolver: zodResolver(schema), defaultValues: defaults ?? {} });
  useEffect(() => {
    if (open) reset(defaults ?? {});
  }, [open, defaults, reset]);
  const submit = handleSubmit(
    async (v) => {
      try {
        await onSubmit(v);
      } catch (e: any) {
        // map server-side validation errors onto fields
        if (e?.fieldErrors)
          Object.entries(e.fieldErrors).forEach(([k, m]) => setError(k as any, { message: String(m) }));
        else throw e;
      }
    },
    () => undefined
  );
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth scroll="paper">
      <form onSubmit={submit} noValidate>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent dividers>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
              gap: 16,
              paddingTop: 4,
            }}
          >
            {fields.map((f) => (
              <div key={f.key} style={{ gridColumn: full.has(f.key) ? '1 / -1' : undefined }}>
                <FieldInput f={f} control={control} error={(errors as any)[f.key]?.message as string | undefined} />
              </div>
            ))}
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={18} /> : submitLabel ?? t('common.save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
