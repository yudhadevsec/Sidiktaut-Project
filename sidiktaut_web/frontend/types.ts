export interface ScanResponse {
  status?: string;
  message?: string;
  url?: string;
  final_dest?: string;
  original_url?: string;
  redirects?: Array<{
    status: number | string;
    url: string;
  }>;
  malicious: number;
  harmless: number;
  suspicious: number;
  undetected: number;
  total_scans: number;
  // Server reputation score: 100 is clean, lower is worse.
  // The UI shows risk as 100 minus reputation, one score everywhere.
  reputation: number;
  sha256?: string;
  error?: string;
  whois?: {
    // available false means the lookup could not run, note says why.
    available: boolean;
    age_days: number | null;
    created_date: string | null;
    registrar: string | null;
    note?: string | null;
  } | null;
  ssl_info?: {
    // true: verified. false: certificate failed verification.
    // null: check could not run, not a verdict on the certificate.
    valid: boolean | null;
    issuer: string | null;
    days_left: number | null;
    note?: string | null;
  } | null;
  typosquatting?: string | null;
  details?: Array<{
    engine_name: string;
    category: string;
    result: string;
  }>;
}

export interface NavItem {
  id: string;
  label: string;
  icon: any;
  group?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  description: string;
  image: string;
}
