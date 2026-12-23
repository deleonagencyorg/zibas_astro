// src/services/api/contact.ts
import { cmsClient } from './client';
import { withSiteFilter } from './config';
import { TtlCache } from './runtime';

export interface ContactFormField {
  label: string;
  placeholder: string;
  required: boolean;
}

export interface ContactFormView {
  title: string;
  contactReason: ContactFormField;
  fullName: ContactFormField;
  email: ContactFormField;
  phone: ContactFormField;
  message: ContactFormField;
  submit: string;
}

export interface ContactOfficeView {
  countryCode: string;
  tab: string;
  name: string;
  address: string;
  phones: string[];
  email: string;
  mapEmbed: string;
}

export interface LegacyContact {
  title: string;
  description: string;
  form: ContactFormView;
  offices: {
    title: string;
    locations: Record<string, Omit<ContactOfficeView, 'countryCode'>>;
  };
}

interface CmsFormField {
  label?: string;
  placeholder?: string;
  required?: boolean;
}

interface CmsContactConfig {
  title?: string;
  description?: string;
  form?: {
    title?: string;
    contactReason?: CmsFormField;
    fullName?: CmsFormField;
    email?: CmsFormField;
    phone?: CmsFormField;
    message?: CmsFormField;
    submit?: string;
  };
  offices?: {
    title?: string;
    locations?: Array<{
      countryCode?: string;
      tab?: string;
      name?: string;
      address?: string;
      phones?: string[];
      email?: string;
      mapEmbed?: string;
      order?: number;
    }>;
  };
}

interface ContactListResponse {
  data: CmsContactConfig[];
}

function text(value?: string): string {
  return value?.trim() || '';
}

function mapField(field?: CmsFormField, requiredDefault = false): ContactFormField {
  return {
    label: text(field?.label),
    placeholder: text(field?.placeholder),
    required: field?.required ?? requiredDefault,
  };
}

function mapForm(form?: CmsContactConfig['form']): ContactFormView {
  return {
    title: text(form?.title),
    contactReason: mapField(form?.contactReason, true),
    fullName: mapField(form?.fullName, true),
    email: mapField(form?.email, true),
    phone: mapField(form?.phone, false),
    message: mapField(form?.message, true),
    submit: text(form?.submit),
  };
}

function mapOffice(
  office: NonNullable<NonNullable<CmsContactConfig['offices']>['locations']>[number]
): ContactOfficeView | null {
  const countryCode = text(office.countryCode);
  if (!countryCode) return null;

  return {
    countryCode,
    tab: text(office.tab) || countryCode,
    name: text(office.name),
    address: text(office.address),
    phones: (office.phones ?? []).map(text).filter(Boolean),
    email: text(office.email),
    mapEmbed: text(office.mapEmbed),
  };
}

function mapOfficesFromArray(
  locations?: NonNullable<CmsContactConfig['offices']>['locations']
): ContactOfficeView[] {
  return (locations ?? [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(mapOffice)
    .filter((office): office is ContactOfficeView => office !== null);
}

async function getContactConfig(locale: string = 'es'): Promise<CmsContactConfig | null> {
  const response = await cmsClient.get<ContactListResponse>(
    'v1/contact',
    withSiteFilter({
      page: 1,
      pageSize: 20,
      languageCode: locale,
    })
  );

  const items = response.data ?? [];
  const item = items[0] ?? null;

  if (!item) return null;
  return item;
}

const legacyContactByLocale = new TtlCache<string, Promise<LegacyContact | null>>();

async function loadLegacyContact(locale: string): Promise<LegacyContact | null> {
  try {
    const config = await getContactConfig(locale);
    if (!config) return null;

    const offices = mapOfficesFromArray(config.offices?.locations);
    return {
      title: text(config.title),
      description: text(config.description),
      form: mapForm(config.form),
      offices: {
        title: text(config.offices?.title),
        locations: Object.fromEntries(offices.map(({ countryCode, ...office }) => [countryCode, office])),
      },
    };
  } catch (error) {
    legacyContactByLocale.delete(locale);
    console.error('[CMS] Error al obtener contacto:', error);
    return null;
  }
}

export function getLegacyContact(locale: string = 'es'): Promise<LegacyContact | null> {
  const cached = legacyContactByLocale.get(locale);
  if (cached) return cached;
  const request = loadLegacyContact(locale);
  legacyContactByLocale.set(locale, request);
  return request;
}
