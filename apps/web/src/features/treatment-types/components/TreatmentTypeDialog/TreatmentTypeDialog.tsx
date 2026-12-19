'use client';

import { type schemas } from '@clinic/shared';
import {
  TREATMENT_SWATCHES,
  priceInputFromCents,
  sanitizeDurationInput,
  sanitizePriceInput,
  treatmentTypePayload,
  treatmentTypeSaveErrorKind,
  validateTreatmentTypeForm,
} from '@clinic/utils/treatment-type';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type FormEvent, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { TextField } from '@/components/ui/TextField/TextField';
import {
  useCreateTreatmentType,
  useUpdateTreatmentType,
} from '@/features/calendar/api/useTreatmentTypes';
import { readApiError } from '@/features/appointments/lib/readApiError';
import { focusIsLost } from '@/features/appointments/lib/focusAppointmentBlock';
import { TreatmentTypeColorPicker } from '@/features/treatment-types/components/TreatmentTypeColorPicker/TreatmentTypeColorPicker';
import { TreatmentTypePreview } from '@/features/treatment-types/components/TreatmentTypePreview/TreatmentTypePreview';
import { useIsMobile } from '@/lib/useIsMobile';

interface TreatmentTypeDialogProps {
  readonly mode: 'add' | 'edit';
  readonly initial?: schemas.TreatmentTypeResponse;
  readonly onClose: () => void;
}

type ServerError = 'nameTaken' | 'saveFailed';

const FORM_ID = 'treatment-type-form';

export function TreatmentTypeDialog({
  mode,
  initial,
  onClose,
}: TreatmentTypeDialogProps): JSX.Element {
  const t = useTranslations('treatmentTypes.dialog');
  const isMobile = useIsMobile();
  const titleId = useId();
  const colorLabelId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const durationRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);

  const [name, setName] = useState(initial?.name ?? '');
  const [duration, setDuration] = useState(initial ? String(initial.defaultDurationMin) : '');
  const [price, setPrice] = useState(priceInputFromCents(initial?.defaultPriceCents ?? null));
  const [colorHex, setColorHex] = useState<string>(initial?.colorHex ?? TREATMENT_SWATCHES[0]);
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState<ServerError | null>(null);

  const createMutation = useCreateTreatmentType();
  const updateMutation = useUpdateTreatmentType(initial?.id ?? '');
  const isPending = createMutation.isPending || updateMutation.isPending;

  const errors = validateTreatmentTypeForm({ name, duration, price });

  // Saving disables the buttons, and a disabled focused button drops the focus. After a
  // refused save the focus goes back to Save (never to the page body or out of the dialog).
  useEffect(() => {
    if (isPending || serverError === null) return;
    const active = document.activeElement;
    if (focusIsLost() || active instanceof HTMLDialogElement) saveRef.current?.focus();
  }, [isPending, serverError]);

  const edit = (apply: () => void): void => {
    apply();
    setServerError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setTried(true);
    if (Object.keys(errors).length > 0) {
      // The first invalid field, in form order, takes the focus.
      const firstInvalid = errors.name ? nameRef : errors.duration ? durationRef : priceRef;
      firstInvalid.current?.focus();
      return;
    }
    setServerError(null);
    const payload = treatmentTypePayload({ name, duration, price }, colorHex);
    const callbacks = {
      onSuccess: onClose,
      onError: (error: unknown) =>
        setServerError(treatmentTypeSaveErrorKind(readApiError(error).status)),
    };
    if (mode === 'add') createMutation.mutate(payload, callbacks);
    else updateMutation.mutate(payload, callbacks);
  };

  const title = mode === 'add' ? t('addTitle') : t('editTitle');
  const saveLabel = isPending ? t('saving') : mode === 'add' ? t('create') : t('save');

  return (
    <Dialog
      variant={isMobile ? 'fullscreen' : 'center'}
      width="md"
      closeOnBackdrop
      labelledBy={titleId}
      onClose={onClose}
      initialFocusRef={nameRef}
      data-testid="treatment-type-dialog"
    >
      <header
        className={clsx(
          'flex shrink-0 items-center',
          isMobile
            ? 'h-[60px] gap-[6px] border-0 border-b border-solid border-pc-hair ps-[14px] pe-[6px]'
            : 'gap-[10px] px-[22px] pt-[18px]',
        )}
      >
        {isMobile ? (
          <Button variant="quiet" iconOnly onClick={onClose} aria-label={t('close')}>
            <Icon name="x" size={20} />
          </Button>
        ) : null}
        <h2 id={titleId} className="m-0 min-w-0 text-[18px] font-semibold text-pc-plum">
          {title}
        </h2>
        {isMobile ? (
          <Button
            ref={saveRef}
            type="submit"
            form={FORM_ID}
            className="ms-auto shrink-0"
            loading={isPending}
            data-testid="treatment-type-save"
          >
            {isPending ? t('saving') : t('saveShort')}
          </Button>
        ) : (
          <Button
            variant="quiet"
            iconOnly
            className="ms-auto !h-[34px] !w-[34px]"
            onClick={onClose}
            aria-label={t('close')}
          >
            <Icon name="x" size={20} />
          </Button>
        )}
      </header>

      <form
        id={FORM_ID}
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-[14px] scroll-pt-[56px] overflow-y-auto px-[22px] pb-[20px] pt-[16px] max-[640px]:px-[16px] max-[640px]:pb-[16px]">
          <TextField
            id="tt-name"
            ref={nameRef}
            label={t('name')}
            autoComplete="off"
            value={name}
            error={tried && errors.name ? t('errorName') : undefined}
            onChange={(event) => edit(() => setName(event.target.value))}
          />

          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[14px]">
            <TextField
              id="tt-duration"
              ref={durationRef}
              label={t('duration')}
              inputMode="numeric"
              autoComplete="off"
              className="tabular-nums"
              value={duration}
              error={tried && errors.duration ? t('errorDuration') : undefined}
              onChange={(event) =>
                edit(() => setDuration(sanitizeDurationInput(event.target.value)))
              }
            />
            <TextField
              id="tt-price"
              ref={priceRef}
              label={isMobile ? t('priceShort') : t('price')}
              hint={t('priceHint')}
              inputMode="decimal"
              autoComplete="off"
              suffix="₪"
              className="tabular-nums"
              value={price}
              error={tried && errors.price ? t('errorPrice') : undefined}
              onChange={(event) => edit(() => setPrice(sanitizePriceInput(event.target.value)))}
            />
          </div>

          <div className="grid gap-[6px] font-pc">
            <span id={colorLabelId} className="text-[13.5px] font-medium text-pc-plum">
              {t('color')}
            </span>
            <TreatmentTypeColorPicker
              value={colorHex}
              labelId={colorLabelId}
              onChange={(hex) => edit(() => setColorHex(hex))}
            />
          </div>

          <TreatmentTypePreview name={name} duration={duration} colorHex={colorHex} />
        </div>

        {serverError ? (
          <div className="shrink-0 px-[22px] pb-[12px] max-[640px]:px-[16px]">
            <InlineMessage kind="error" data-testid="treatment-type-error">
              {serverError === 'nameTaken' ? t('nameTaken') : t('saveFailed')}
            </InlineMessage>
          </div>
        ) : null}

        {isMobile ? null : (
          <footer className="flex shrink-0 items-center justify-end gap-[10px] border-0 border-t border-solid border-pc-hair px-[22px] py-[14px]">
            <Button variant="secondary" onClick={onClose} disabled={isPending}>
              {t('cancel')}
            </Button>
            <Button
              ref={saveRef}
              type="submit"
              loading={isPending}
              data-testid="treatment-type-save"
            >
              {saveLabel}
            </Button>
          </footer>
        )}
      </form>
    </Dialog>
  );
}
