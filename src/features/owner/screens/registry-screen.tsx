// RegistryScreen: the owner vehicle and driver registries — one row per
// asset, each with its licence details, expiry and verification state
// (the same five states documents use). Read surfaces only for now:
// every row comes from the data seam, so both render a real empty state
// until owners can register assets.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import type {
  RegisteredDriver,
  RegisteredVehicle,
} from '@/domain/types/verification';
import {
  assetDisplayState,
  type DocumentDisplayState,
} from '@/domain/rules/verification';
import { Table } from '@/components/table';
import { Badge } from '@/components/badge';
import type { BadgeTone } from '@/components/badge';
import styles from '../owner.module.css';

const STATE_TONES: Record<DocumentDisplayState, BadgeTone> = {
  waiting: 'info',
  verified: 'success',
  rejected: 'danger',
  expiring: 'warning',
  expired: 'danger',
};

const STATE_KEYS: Record<DocumentDisplayState, MessageKey> = {
  waiting: 'verify.state.waiting',
  verified: 'verify.state.verified',
  rejected: 'verify.state.rejected',
  expiring: 'verify.state.expiring',
  expired: 'verify.state.expired',
};

function stateBadge(
  locale: Locale,
  state: Parameters<typeof assetDisplayState>[0],
  expiry: string | null,
  today: Date,
) {
  const t = (key: MessageKey) => translate(locale, key);
  const display = assetDisplayState(state, expiry, today);
  return (
    <Badge tone={STATE_TONES[display]}>{t(STATE_KEYS[display])}</Badge>
  );
}

export function VehicleRegistryScreen({
  locale,
  vehicles,
}: {
  locale: Locale;
  vehicles: RegisteredVehicle[];
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const today = new Date();
  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('owner.registry.vehiclesTitle')}</h1>
      <p className={styles.recordMeta}>{t('owner.registry.vehiclesDesc')}</p>
      <Table
        columns={[
          { key: 'plate', label: t('owner.registry.colPlate') },
          { key: 'licence', label: t('owner.registry.colLicence') },
          { key: 'expiry', label: t('owner.registry.colExpiry') },
          { key: 'state', label: t('owner.registry.colState') },
        ]}
        rows={vehicles.map((vehicle) => [
          vehicle.plateNumber,
          vehicle.licenceNumber,
          vehicle.licenceExpiry ?? '—',
          stateBadge(locale, vehicle.state, vehicle.licenceExpiry, today),
        ])}
        emptyLabel={t('owner.registry.emptyVehicles')}
      />
    </div>
  );
}

export function DriverRegistryScreen({
  locale,
  drivers,
}: {
  locale: Locale;
  drivers: RegisteredDriver[];
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const today = new Date();
  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('owner.registry.driversTitle')}</h1>
      <p className={styles.recordMeta}>{t('owner.registry.driversDesc')}</p>
      <Table
        columns={[
          { key: 'name', label: t('owner.registry.colDriver') },
          { key: 'licence', label: t('owner.registry.colLicence') },
          { key: 'expiry', label: t('owner.registry.colExpiry') },
          { key: 'state', label: t('owner.registry.colState') },
        ]}
        rows={drivers.map((driver) => [
          driver.name,
          driver.licenceNumber,
          driver.licenceExpiry ?? '—',
          stateBadge(locale, driver.state, driver.licenceExpiry, today),
        ])}
        emptyLabel={t('owner.registry.emptyDrivers')}
      />
    </div>
  );
}
