export const RAIL_PATTERNS = {
  auBsb: /^\d{3}-?\d{3}$/,
  auAccount: /^\d{6,10}$/,
  payIdEmail: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  payIdPhone: /^(\+61|0)4\d{8}$/,
  payIdAbn: /^\d{11}$/,
  payIdOrg: /^[A-Za-z0-9][A-Za-z0-9._-]{2,255}$/,
  sgUen: /^(\d{8,9}[A-Z]|[TSR]\d{2}[A-Z0-9]{2}\d{4}[A-Z])$/,
  sgMobile: /^\+65[89]\d{7}$/,
  hkFpsId: /^\d{7,9}$/,
  hkMobile: /^\+852[4-9]\d{7}$/,
  hkEmail: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  inVpa: /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/,
  inIfsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  inAccount: /^\d{9,18}$/,
  nzBecs: /^\d{2}-\d{4}-\d{7}-\d{2,3}$/,
} as const

export type Rail =
  | 'au_npp'
  | 'au_payid'
  | 'sg_paynow'
  | 'hk_fps'
  | 'in_upi'
  | 'nz_becs'

export type PayIdType = 'email' | 'phone' | 'abn' | 'organisation_id'
export type PayNowProxy = 'uen' | 'mobile'
export type FpsProxy = 'fps_id' | 'mobile' | 'email'
export type UpiAddressing = 'vpa' | 'account'

export type BeneficiaryAccount =
  | {
      rail: 'au_npp'
      bsb: string
      account_number: string
      account_name: string
    }
  | {
      rail: 'au_payid'
      payid_type: PayIdType
      payid: string
    }
  | {
      rail: 'sg_paynow'
      proxy_type: PayNowProxy
      proxy_value: string
    }
  | {
      rail: 'hk_fps'
      proxy_type: FpsProxy
      proxy_value: string
    }
  | {
      rail: 'in_upi'
      addressing: 'vpa'
      vpa: string
    }
  | {
      rail: 'in_upi'
      addressing: 'account'
      ifsc: string
      account_number: string
      account_name: string
    }
  | {
      rail: 'nz_becs'
      account_number: string
      account_name: string
    }

export type ValidationIssue = {
  field: string
  message: string
}

export function validateAccount(account: BeneficiaryAccount): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  switch (account.rail) {
    case 'au_npp':
      if (!RAIL_PATTERNS.auBsb.test(account.bsb)) {
        issues.push({
          field: 'account.bsb',
          message: 'BSB must be six digits, optionally written as XXX-XXX.',
        })
      }
      if (!RAIL_PATTERNS.auAccount.test(account.account_number)) {
        issues.push({
          field: 'account.account_number',
          message: 'Australian account numbers are 6 to 10 digits.',
        })
      }
      break
    case 'au_payid': {
      const pattern =
        account.payid_type === 'email'
          ? RAIL_PATTERNS.payIdEmail
          : account.payid_type === 'phone'
            ? RAIL_PATTERNS.payIdPhone
            : account.payid_type === 'abn'
              ? RAIL_PATTERNS.payIdAbn
              : RAIL_PATTERNS.payIdOrg
      if (!pattern.test(account.payid)) {
        issues.push({
          field: 'account.payid',
          message: `PayID does not match the ${account.payid_type} format.`,
        })
      }
      break
    }
    case 'sg_paynow': {
      const pattern =
        account.proxy_type === 'uen' ? RAIL_PATTERNS.sgUen : RAIL_PATTERNS.sgMobile
      if (!pattern.test(account.proxy_value)) {
        issues.push({
          field: 'account.proxy_value',
          message: `PayNow ${account.proxy_type} is invalid.`,
        })
      }
      break
    }
    case 'hk_fps': {
      const pattern =
        account.proxy_type === 'fps_id'
          ? RAIL_PATTERNS.hkFpsId
          : account.proxy_type === 'mobile'
            ? RAIL_PATTERNS.hkMobile
            : RAIL_PATTERNS.hkEmail
      if (!pattern.test(account.proxy_value)) {
        issues.push({
          field: 'account.proxy_value',
          message: `FPS ${account.proxy_type} is invalid.`,
        })
      }
      break
    }
    case 'in_upi':
      if (account.addressing === 'vpa') {
        if (!RAIL_PATTERNS.inVpa.test(account.vpa)) {
          issues.push({
            field: 'account.vpa',
            message: 'UPI VPA must look like name@bank.',
          })
        }
      } else {
        if (!RAIL_PATTERNS.inIfsc.test(account.ifsc)) {
          issues.push({
            field: 'account.ifsc',
            message: 'IFSC must be 11 characters, with 0 as the fifth character.',
          })
        }
        if (!RAIL_PATTERNS.inAccount.test(account.account_number)) {
          issues.push({
            field: 'account.account_number',
            message: 'Indian account numbers are 9 to 18 digits.',
          })
        }
      }
      break
    case 'nz_becs':
      if (!RAIL_PATTERNS.nzBecs.test(account.account_number)) {
        issues.push({
          field: 'account.account_number',
          message: 'NZ BECS accounts use the form 12-3456-0123456-00.',
        })
      }
      break
  }

  return issues
}

export const SAMPLE_ACCOUNTS: Record<Rail, BeneficiaryAccount> = {
  au_npp: {
    rail: 'au_npp',
    bsb: '062-000',
    account_number: '12345678',
    account_name: 'Harbourline Trading Pty Ltd',
  },
  au_payid: {
    rail: 'au_payid',
    payid_type: 'email',
    payid: 'treasury@harbourline.example',
  },
  sg_paynow: {
    rail: 'sg_paynow',
    proxy_type: 'uen',
    proxy_value: '201912345A',
  },
  hk_fps: {
    rail: 'hk_fps',
    proxy_type: 'fps_id',
    proxy_value: '1234567',
  },
  in_upi: {
    rail: 'in_upi',
    addressing: 'vpa',
    vpa: 'payouts@northstarupi',
  },
  nz_becs: {
    rail: 'nz_becs',
    account_number: '12-3456-0123456-00',
    account_name: 'Kauri Freight Limited',
  },
}
